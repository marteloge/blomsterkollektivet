import { z } from "@medusajs/framework/zod"
import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  acquireLockStep,
  createOrderFulfillmentWorkflow,
  createOrderShipmentWorkflow,
  emitEventStep,
  releaseLockStep,
} from "@medusajs/medusa/core-flows"
import type { Kilde } from "../../modules/bondeapi/models/felles"
import { lesDroppordre, lesEnOrdre, lesPakkeliste } from "../../lib/ordre"
import { feil, norsk } from "../../lib/tekster"
import { loggEndringStep } from "../bondeapi/logg"
import { leggTilSystemlinjeStep } from "../samtale/system"

// BESTILLINGENE I ET DROPP for bonden: lese dem, og merke dem som pakket og sendt. Bakrommet (/admin/bestillinger) og
// API-et (/bondeapi/v1) bruker de samme arbeidsflytene, så reglene og loggen er like. Hver lesing logges også, fordi
// bestillingene har navn, adresse og telefon (docs/api-og-mcp.md, «Personvern»).
//
// «Pakket» er en forsendelse i Medusa (createOrderFulfillmentWorkflow), som også tar pluggene ut av lageret.
// «Sendt» er en sendt forsendelse (createOrderShipmentWorkflow), med sporingsnummeret som etikett. Kunden får e-posten
// «Pakken er sendt» når hendelsen ordre.sendt kommer (src/subscribers/ordre-sendt.ts). Medusa sender ingen e-post selv.
// Finnes det en samtale om bestillingen (innboksen), får den en systemlinje om pakket og sendt.

export const ORDRE_SENDT = "ordre.sendt"

type Hvem = { bonde_id: string; kilde: Kilde; nokkel_id: string | null }

export const sendtSkjema = z.object({
  // Sporingsnummeret fra fraktselskapet. Valgfritt, men kunden får det i e-posten.
  sporingsnummer: z.string().trim().max(60, norsk("skjema.ordre.sporingsnummer")).nullish().transform((t) => t || null),
})

const logg = (inn: Hvem, handling: string, mal_id: string, etter: unknown, forTekst?: unknown) => ({
  bonde_id: inn.bonde_id,
  kilde: inn.kilde,
  nokkel_id: inn.nokkel_id,
  handling,
  mal_type: "ordre",
  mal_id,
  for: forTekst ?? null,
  etter,
})

// LESING

const lesDroppordreStep = createStep(
  "les-droppordre",
  async ({ bonde_id, dropp, hva }: { bonde_id: string; dropp: string; hva: "ordre" | "pakkeliste" }, { container }) =>
    new StepResponse(
      hva === "ordre"
        ? { ordre: await lesDroppordre(container, bonde_id, dropp), pakkeliste: null }
        : { ordre: null, pakkeliste: await lesPakkeliste(container, bonde_id, dropp) }
    )
)

export const lesDroppordreWorkflow = createWorkflow(
  "les-droppordre",
  (inn: Hvem & { dropp: string; hva: "ordre" | "pakkeliste" }) => {
    const svar = lesDroppordreStep(inn)
    loggEndringStep(
      transform({ inn, svar }, ({ inn, svar }) => {
        const d = svar.ordre ?? svar.pakkeliste!
        const antall = svar.ordre ? svar.ordre.ordre.length : svar.pakkeliste!.pakkeliste.length
        return logg(inn, "les", d.dropp.id, { hva: inn.hva, dropp: d.dropp.handle, antall })
      })
    )
    return new WorkflowResponse(svar)
  }
)

const lesEnOrdreStep = createStep("les-en-ordre", async ({ bonde_id, order_id }: { bonde_id: string; order_id: string }, { container }) =>
  new StepResponse(await lesEnOrdre(container, bonde_id, order_id))
)

export const lesOrdreWorkflow = createWorkflow("les-ordre", (inn: Hvem & { order_id: string }) => {
  const o = lesEnOrdreStep(inn)
  loggEndringStep(transform({ inn, o }, ({ inn, o }) => logg(inn, "les", inn.order_id, { hva: "ordre", nummer: o.ordre.nummer })))
  return new WorkflowResponse(transform({ o }, ({ o }) => ({ dropp: o.dropp, ordre: o.ordre })))
})

// Låsen på én bestilling. «Pakket» og «sendt» holder den fra statusen leses til forsendelsen er laget, så to trykk
// samtidig (eller Bakrommet og API-et) aldri lager to forsendelser eller sender to e-poster. Den andre venter og
// får «er alt pakket» eller «er alt sendt». executeOnSubWorkflow: Medusa hopper ellers over låsen når arbeidsflyten
// kjører inne i en annen.
const ordrelas = (inn: { order_id: string }) => transform({ inn }, ({ inn }) => `ordre-${inn.order_id}`)

// PAKKET: bare en betalt bestilling. Kunden får ingen e-post.

const kontrollerStatusStep = createStep(
  "kontroller-status",
  async ({ bonde_id, order_id, ny }: { bonde_id: string; order_id: string; ny: "pakket" | "sendt" }, { container }) => {
    const o = await lesEnOrdre(container, bonde_id, order_id)
    const lov = ny === "pakket" ? ["betalt"] : ["betalt", "pakket"]
    if (!lov.includes(o.ordre.status)) {
      throw feil(MedusaError.Types.NOT_ALLOWED, ny === "pakket" ? "feil.ordre.kanIkkePakkes" : "feil.ordre.kanIkkeSendes", {
        nummer: o.ordre.nummer,
      })
    }
    return new StepResponse(o)
  }
)

export const markerPakketWorkflow = createWorkflow("marker-pakket", (inn: Hvem & { order_id: string }) => {
  const las = ordrelas(inn)
  acquireLockStep({ key: las, timeout: 5, ttl: 30, executeOnSubWorkflow: true })
  const o = kontrollerStatusStep(transform({ inn }, ({ inn }) => ({ ...inn, ny: "pakket" as const })))
  createOrderFulfillmentWorkflow.runAsStep({
    input: transform({ inn, o }, ({ inn, o }) => ({ order_id: inn.order_id, items: o.varer, no_notification: true })),
  })
  loggEndringStep(
    transform({ inn, o }, ({ inn, o }) => logg(inn, "pakket", inn.order_id, { status: "pakket" }, { status: o.ordre.status }))
  )
  leggTilSystemlinjeStep(
    transform({ inn, o }, ({ inn, o }) => ({
      bonde_id: inn.bonde_id,
      type: "ordre" as const,
      kontekst_id: inn.order_id,
      nokkel: "ordre.pakket" as const,
      verdier: { nummer: o.ordre.nummer },
    }))
  )
  releaseLockStep({ key: las, executeOnSubWorkflow: true })
  return new WorkflowResponse(transform({ o }, ({ o }) => ({ nummer: o.ordre.nummer, status: "pakket" as const })))
})

// SENDT: en betalt bestilling pakkes først. Kunden får e-post med sporingsnummeret.
export const markerSendtWorkflow = createWorkflow(
  "marker-sendt",
  (inn: Hvem & { order_id: string; sporingsnummer: string | null }) => {
    const las = ordrelas(inn)
    acquireLockStep({ key: las, timeout: 5, ttl: 30, executeOnSubWorkflow: true })
    const o = kontrollerStatusStep(transform({ inn }, ({ inn }) => ({ ...inn, ny: "sendt" as const })))
    const ny = when("pakk-forst", { o }, ({ o }) => !o.forsendelse).then(() =>
      createOrderFulfillmentWorkflow.runAsStep({
        input: transform({ inn, o }, ({ inn, o }) => ({ order_id: inn.order_id, items: o.varer, no_notification: true })),
      })
    )
    createOrderShipmentWorkflow.runAsStep({
      input: transform({ inn, o, ny }, ({ inn, o, ny }) => ({
        order_id: inn.order_id,
        fulfillment_id: o.forsendelse ?? ny!.id,
        items: o.varer,
        labels: inn.sporingsnummer ? [{ tracking_number: inn.sporingsnummer, tracking_url: "", label_url: "" }] : [],
        no_notification: true,
      })),
    })
    emitEventStep({
      eventName: ORDRE_SENDT,
      data: transform({ inn }, ({ inn }) => ({ order_id: inn.order_id, sporingsnummer: inn.sporingsnummer })),
    })
    loggEndringStep(
      transform({ inn, o }, ({ inn, o }) =>
        logg(inn, "sendt", inn.order_id, { status: "sendt", sporingsnummer: inn.sporingsnummer }, { status: o.ordre.status })
      )
    )
    leggTilSystemlinjeStep(
      transform({ inn, o }, ({ inn, o }) => ({
        bonde_id: inn.bonde_id,
        type: "ordre" as const,
        kontekst_id: inn.order_id,
        nokkel: "ordre.sendt" as const,
        verdier: {
          nummer: o.ordre.nummer,
          ...(inn.sporingsnummer ? { sporingsnummer: inn.sporingsnummer } : {}),
        },
      }))
    )
    releaseLockStep({ key: las, executeOnSubWorkflow: true })
    return new WorkflowResponse(transform({ o }, ({ o }) => ({ nummer: o.ordre.nummer, status: "sendt" as const })))
  }
)

// SEND ALLE PAKKEDE i et dropp. Hver bestilling sendes for seg med arbeidsflyten over, med låsen på bestillingen og
// statusen lest på nytt inne i den, så én som feiler eller alt er sendt, ikke stopper de andre. Svaret sier hvor mange
// som ble sendt, og hvilke som ikke ble det.
const sendPakkedeStep = createStep(
  "send-pakkede",
  async (inn: Hvem & { dropp: string }, { container }) => {
    const d = await lesDroppordre(container, inn.bonde_id, inn.dropp)
    const pakket = d.ordre.filter((o) => o.status === "pakket")
    const feilet: number[] = []
    for (const o of pakket) {
      const { errors } = await markerSendtWorkflow(container).run({
        input: { bonde_id: inn.bonde_id, kilde: inn.kilde, nokkel_id: inn.nokkel_id, order_id: o.id, sporingsnummer: null },
        throwOnError: false,
      })
      if (errors.length) {
        feilet.push(o.nummer)
      }
    }
    return new StepResponse({ sendt: pakket.length - feilet.length, feilet })
  }
)

export const sendPakkedeWorkflow = createWorkflow("send-pakkede", (inn: Hvem & { dropp: string }) => {
  return new WorkflowResponse(sendPakkedeStep(inn))
})

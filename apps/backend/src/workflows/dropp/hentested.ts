import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, releaseLockStep } from "@medusajs/medusa/core-flows"
import { HENTESTEDFELT, type Hentested, hentestedIdForOrdre } from "../../lib/hentested"
import { BETALINGSSTATUSFELT, type Raordre, statusFor } from "../../lib/ordre"
import { feil, type Nokkel, norsk } from "../../lib/tekster"
import type { Kilde } from "../../modules/bondeapi/models/felles"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"
import { loggEndringStep } from "../bondeapi/logg"
import { lagerlas } from "../kasse/fullfor-brett"

// HENTESTEDET I ET DROPP (src/modules/dropp/models/hentested.ts, docs/kasse.md, «Hent selv»). Hovedbonden og hver
// medbonde kan slå på «Kunder kan hente hos meg» for droppet, med adresse (fylt ut fra profilen) og en kort merknad.
//
//   Hvem:     bare hovedbonden og medbøndene i droppet, og hver bare sitt eget sted. Bonden er den som er logget inn
//             (eller eier nøkkelen). Alle andre får «fant ikke», som for et dropp som ikke finnes.
//   Valgt:    når noen har en bestilling som hentes på stedet, kan det ikke slås av, og adressen kan ikke endres.
//             Kunden har betalt for å hente der. Merknaden kan alltid endres.
//   Navnet:   bondens merke da stedet ble laget.
//
// Kontrollen og lagringen skjer under låsen kassen tar når et brett blir en ordre (lagerlas), så ingen bestilling kan
// komme inn mellom kontrollen av om stedet er valgt og endringen. Hver endring står i endringsloggen.

const melding = (nokkel: Nokkel) => ({ message: norsk(nokkel) })

// Teksten bonden skriver, står i kassen, på kvitteringen og i e-posten til kunden. Én linje uten kontrolltegn, og
// adressen og merknaden kan ikke være lenker: kunden skal ikke sendes videre fra en tekst vi viser som vår.
const KONTROLLTEGN = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/
const LENKE = /https?:|www\.|:\/\//i
const linje = (maks: number, lengde: Nokkel, utenLenke: boolean) =>
  z
    .string()
    .trim()
    .refine((t) => t.length <= maks, melding(lengde))
    .refine((t) => !KONTROLLTEGN.test(t), melding("skjema.hentested.enLinje"))
    .refine((t) => !utenLenke || !LENKE.test(t), melding("skjema.hentested.lenke"))
    .nullish()
    .transform((t) => t || null)

export const hentestedSkjema = z
  .object({
    aktiv: z.boolean(),
    adresse: linje(200, "skjema.hentested.adresse", true),
    postnummer: z.string().trim().nullish().transform((t) => t || null),
    poststed: linje(100, "skjema.hentested.poststed", false),
    // «Slik finner du fram». Kort, for den står i kassen og i e-posten.
    merknad: linje(200, "skjema.hentested.merknad", true),
  })
  .superRefine((h, ctx) => {
    // Et sted som slås av, trenger ikke adresse.
    if (!h.aktiv) {
      return
    }
    if (!h.adresse) {
      ctx.addIssue({ code: "custom", path: ["adresse"], message: norsk("skjema.hentested.adresse") })
    }
    if (!h.postnummer || !/^\d{4}$/.test(h.postnummer)) {
      ctx.addIssue({ code: "custom", path: ["postnummer"], message: norsk("skjema.hentested.postnummer") })
    }
    if (!h.poststed) {
      ctx.addIssue({ code: "custom", path: ["poststed"], message: norsk("skjema.hentested.poststed") })
    }
  })

export type Hentestedinn = z.infer<typeof hentestedSkjema>

type Hvem = { bonde_id: string; kilde: Kilde; nokkel_id: string | null }

type Droppfelt = {
  id: string
  handle: string
  navn: string
  status: string
  bonde: { id: string; merke: string } | null
  medbonder: ({ bonde_id: string } | null)[]
  hentesteder: (Record<string, unknown> | null)[]
  orders: ({ id: string } | null)[]
}

// Bondens sted i droppet, det profilen foreslår, og hvor mange bestillinger som hentes der. Er hun verken hovedbonde
// eller medbonde i droppet, finnes det ikke for henne.
export async function lesHentestedForBonde(container: MedusaContainer, handle: string, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "handle", "navn", "status", "bonde.id", "bonde.merke", "medbonder.bonde_id", "orders.id",
      ...HENTESTEDFELT.map((f) => `hentesteder.${f}`),
    ],
    filters: { handle },
  })
  const dropp = data[0] as unknown as Droppfelt | undefined
  const rolle = !dropp?.bonde
    ? null
    : dropp.bonde.id === bonde_id
      ? ("hovedbonde" as const)
      : (dropp.medbonder ?? []).some((m) => m?.bonde_id === bonde_id)
        ? ("medbonde" as const)
        : null
  if (!dropp?.bonde || !rolle) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
  }
  const rad = (dropp.hentesteder ?? []).find((h) => h?.bonde_id === bonde_id) as (Hentested & Record<string, unknown>) | undefined
  const hentested: Hentested | null = rad
    ? {
        id: rad.id,
        dropp_id: dropp.id,
        bonde_id,
        navn: rad.navn,
        adresse: rad.adresse,
        postnummer: rad.postnummer,
        poststed: rad.poststed,
        merknad: rad.merknad ?? null,
        aktiv: rad.aktiv === true,
      }
    : null
  const { data: bonder } = await query.graph({
    entity: "bonde",
    fields: ["id", "merke", "adresse", "postnummer", "poststed"],
    filters: { id: bonde_id },
  })
  const bonde = bonder[0]
  // Bestillingene som hentes på stedet og ikke er refundert. Tilleggene er egne ordre og telles med.
  const ider = (dropp.orders ?? []).flatMap((o) => (o ? [o.id] : []))
  const { data: ordrer } =
    hentested && ider.length
      ? await query.graph({
          entity: "order",
          fields: ["id", "status", "shipping_methods.data", ...BETALINGSSTATUSFELT, "fulfillments.id", "fulfillments.shipped_at", "fulfillments.canceled_at"],
          filters: { id: ider },
        })
      : { data: [] }
  const valgt = (ordrer as Raordre[]).filter((o) => hentestedIdForOrdre(o) === hentested?.id && statusFor(o) !== "refundert").length
  return {
    dropp: { id: dropp.id, handle: dropp.handle, navn: dropp.navn, status: dropp.status },
    hovedbonde: { merke: dropp.bonde.merke },
    rolle,
    hentested,
    // Det skjemaet fylles med når hun ikke har et sted: merket og adressen fra profilen.
    standard: {
      navn: bonde?.merke ?? "",
      adresse: bonde?.adresse ?? "",
      postnummer: bonde?.postnummer ?? "",
      poststed: bonde?.poststed ?? "",
    },
    valgt,
  }
}

export type Hentestedvisning = Awaited<ReturnType<typeof lesHentestedForBonde>>

// Det som lagres på stedet. Droppet og id-en endres aldri.
type Felt = Omit<Hentested, "id" | "dropp_id">

type Plan = {
  dropp_id: string
  for: Hentested | null
  etter: Felt | null
}

const feltFra = (h: Hentested): Felt => ({
  bonde_id: h.bonde_id,
  navn: h.navn,
  adresse: h.adresse,
  postnummer: h.postnummer,
  poststed: h.poststed,
  merknad: h.merknad,
  aktiv: h.aktiv,
})

const planleggHentestedStep = createStep(
  "planlegg-hentested",
  async (inn: Hentestedinn & { handle: string; bonde_id: string }, { container }): Promise<StepResponse<Plan>> => {
    const lest = await lesHentestedForBonde(container, inn.handle, inn.bonde_id)
    const gammelt = lest.hentested
    // Et sted som ikke finnes, og som ikke skal slås på: ingenting å gjøre.
    if (!gammelt && !inn.aktiv) {
      return new StepResponse({ dropp_id: lest.dropp.id, for: null, etter: null })
    }
    const etter: Felt = {
      bonde_id: inn.bonde_id,
      navn: gammelt?.navn ?? lest.standard.navn,
      // Slås stedet av, står adressen igjen som den var. Bestillinger kan peke på det.
      adresse: inn.aktiv ? inn.adresse! : (gammelt?.adresse ?? ""),
      postnummer: inn.aktiv ? inn.postnummer! : (gammelt?.postnummer ?? ""),
      poststed: inn.aktiv ? inn.poststed! : (gammelt?.poststed ?? ""),
      merknad: inn.merknad,
      aktiv: inn.aktiv,
    }
    const flyttet =
      !!gammelt && (gammelt.adresse !== etter.adresse || gammelt.postnummer !== etter.postnummer || gammelt.poststed !== etter.poststed)
    if (lest.valgt > 0 && gammelt && (!etter.aktiv || flyttet)) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.hentested.valgt", { antall: lest.valgt })
    }
    return new StepResponse({ dropp_id: lest.dropp.id, for: gammelt, etter })
  }
)

// Det som må til for å sette stedet tilbake: det gamle, eller id-en på det som ble laget.
type Angre = { for: Hentested | null; ny: string | null } | null

// Lager eller endrer stedet. Går noe galt senere i arbeidsflyten, settes det tilbake slik det var.
const lagreHentestedStep = createStep(
  "lagre-hentested",
  async (plan: Plan, { container }): Promise<StepResponse<string | null, Angre>> => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    if (!plan.etter) {
      return new StepResponse(null, null)
    }
    if (plan.for) {
      const [lagret] = await droppene.updateHentesteds([{ id: plan.for.id, ...plan.etter }])
      return new StepResponse(lagret.id, { for: plan.for, ny: null })
    }
    const ny = await droppene.createHentesteds({ ...plan.etter, dropp_id: plan.dropp_id })
    return new StepResponse(ny.id, { for: null, ny: ny.id })
  },
  async (angre: Angre | undefined, { container }) => {
    if (!angre) {
      return
    }
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    if (angre.ny) {
      await droppene.deleteHentesteds(angre.ny)
    } else if (angre.for) {
      await droppene.updateHentesteds([{ id: angre.for.id, ...feltFra(angre.for) }])
    }
  }
)

// Låsen er droppets lagerlås, så den leses etter droppet. Rollen sjekkes før låsen tas, så bare hovedbonden og
// medbøndene kan holde kassens lås i droppet. Den sjekkes en gang til inne i låsen (planleggHentestedStep).
const droppIdStep = createStep("dropp-id", async ({ handle, bonde_id }: { handle: string; bonde_id: string }, { container }) => {
  const lest = await lesHentestedForBonde(container, handle, bonde_id)
  return new StepResponse(lest.dropp.id)
})

const somLogg = (h: Pick<Hentested, "aktiv" | "adresse" | "postnummer" | "poststed" | "merknad"> | null) =>
  h ? { aktiv: h.aktiv, adresse: h.adresse, postnummer: h.postnummer, poststed: h.poststed, merknad: h.merknad } : null

export const settHentestedWorkflow = createWorkflow(
  "sett-hentested",
  (inn: Hentestedinn & Hvem & { handle: string }) => {
    const dropp_id = droppIdStep(transform({ inn }, ({ inn }) => ({ handle: inn.handle, bonde_id: inn.bonde_id })))
    const las = transform({ dropp_id }, ({ dropp_id }) => lagerlas(dropp_id))
    acquireLockStep({ key: las, timeout: 30, ttl: 120, executeOnSubWorkflow: true })
    const plan = planleggHentestedStep(inn)
    lagreHentestedStep(plan)
    loggEndringStep(
      transform({ inn, plan }, ({ inn, plan }) => ({
        bonde_id: inn.bonde_id,
        kilde: inn.kilde,
        nokkel_id: inn.nokkel_id,
        handling: "hentested",
        mal_type: "dropp",
        mal_id: plan.dropp_id,
        for: somLogg(plan.for),
        etter: somLogg(plan.etter),
      }))
    )
    releaseLockStep({ key: las, executeOnSubWorkflow: true })
    return new WorkflowResponse(transform({ plan }, ({ plan }) => ({ aktiv: !!plan.etter?.aktiv })))
  }
)

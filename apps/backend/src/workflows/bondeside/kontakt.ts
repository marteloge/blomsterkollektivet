import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { bondelenke, kundelenke, sendKontaktkvittering, sendNyeMeldinger } from "../../lib/epost/samtale"
import { lesBondeTilSamtale } from "../../lib/samtale"
import { enLinje } from "../../lib/varsel"
import { feil, sprakFra } from "../../lib/tekster"
import { lagSamtaleStep } from "../samtale/start"
import type { Kontaktmelding } from "./skjema"

// «TA KONTAKT» på bondens side. Meldingen blir en samtale i innboksen hennes (typen «kontakt»), med meldingen som
// første melding fra kunden. Bonden får et varsel om ny melding med lenke til innboksen, på sitt språk, og kunden en
// kvittering med lenken til samtalen, på butikkens språk. Ingen av e-postene har kundens adresse som svaradresse:
// svaret kommer i samtalen. Var kunden innlogget, hører samtalen til kontoen hennes (Min side).
// Fella mot roboter kontrolleres i ruten.

type Inn = Omit<Kontaktmelding, "felle"> & { handle: string; sprak: string; kunde_id: string | null }

const EMNE = 80

const finnBondenTilKontaktStep = createStep("finn-bonden-til-kontakt", async ({ handle }: Inn, { container }) => {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id"],
    filters: { handle, status: "godkjent" },
  })
  if (!data[0]) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBonden")
  }
  return new StepResponse({ bonde_id: data[0].id as string })
})

const sendKontaktvarslerStep = createStep(
  "send-kontaktvarsler",
  async (
    { inn, bonde_id, samtale }: { inn: Inn; bonde_id: string; samtale: { id: string; nokkel: string; emne: string } },
    { container }
  ) => {
    const bonde = await lesBondeTilSamtale(container, bonde_id)
    if (!bonde) {
      return new StepResponse(null)
    }
    await sendNyeMeldinger(container, {
      til: bonde.eposter,
      sprak: bonde.sprak,
      fra: inn.navn,
      emne: samtale.emne,
      meldinger: [inn.melding],
      lenke: bondelenke(container, samtale.id),
    })
    await sendKontaktkvittering(container, {
      til: inn.epost,
      sprak: inn.sprak,
      merke: bonde.merke,
      lenke: kundelenke(container, samtale.nokkel),
      bonde: bonde.handle,
    })
    return new StepResponse(null)
  }
)

export const sendKontaktmeldingWorkflow = createWorkflow("send-kontaktmelding", function (inn: Inn) {
  const { bonde_id } = finnBondenTilKontaktStep(inn)
  const emne = transform({ inn }, ({ inn }) => {
    const forste = enLinje(inn.melding).replace(/\s+/g, " ")
    return (inn.emne && enLinje(inn.emne)) || (forste.length > EMNE ? `${forste.slice(0, EMNE - 1).trimEnd()}…` : forste)
  })
  const samtale = lagSamtaleStep(
    transform({ inn, bonde_id, emne }, ({ inn, bonde_id, emne }) => ({
      grunnlag: {
        bonde_id,
        type: "kontakt" as const,
        kontekst_id: null,
        emne,
        kunde_customer_id: inn.kunde_id,
        kunde_epost: inn.epost,
        kunde_navn: enLinje(inn.navn),
        kunde_sprak: sprakFra(inn.sprak),
        kunde_telefon: inn.telefon,
      },
      forste: { fra: "kunde" as const, tekst: inn.melding },
      valg: { bonden_varslet: true },
    }))
  )
  sendKontaktvarslerStep(
    transform({ inn, bonde_id, samtale, emne }, ({ inn, bonde_id, samtale, emne }) => ({
      inn,
      bonde_id,
      samtale: { id: samtale.id, nokkel: samtale.nokkel, emne },
    }))
  )
  return new WorkflowResponse({ ok: true })
})

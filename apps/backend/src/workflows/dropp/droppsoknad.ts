import { randomBytes } from "node:crypto"
import type { MedusaContainer } from "@medusajs/framework/types"
import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createRemoteLinkStep } from "@medusajs/medusa/core-flows"
import { FILADRESSE } from "../../lib/butikk"
import { valider } from "../../lib/valider"
import { BONDE_MODULE } from "../../modules/bonde"
import { DROPP_MODULE } from "../../modules/dropp"
import { SOKNADSSTATUSER } from "../../modules/dropp/models/felles"
import type DroppService from "../../modules/dropp/service"
import { finnGrunnlagForDropp, opprettDroppWorkflow } from "./opprett-dropp"
import { droppsoknadSkjema, manglerIUtkast, tilDroppInn, tomtUtkast, Utkast } from "./skjema"

// VEIEN FRAM TIL ET DROPP. Bonden søker, administrator godkjenner, bonden setter opp et utkast og sender det til
// godkjenning, og administrator legger det ut. Selve droppet, med produkter og lager, lages først da,
// av arbeidsflyten i opprett-dropp.ts. Fram til det er alt bare et utkast som kan endres fritt.

type Status = (typeof SOKNADSSTATUSER)[number]

const STATUSORD: Record<Status, string> = {
  soknad: "ikke behandlet ennå",
  avvist: "avvist",
  utkast: "et utkast hos bonden",
  til_godkjenning: "sendt til godkjenning",
  lagt_ut: "lagt ut",
}

type SoknadInn = z.input<typeof droppsoknadSkjema> & { bonde_id: string }

const opprettDroppsoknadStep = createStep(
  "opprett-droppsoknad",
  async ({ bonde_id: _bonde, ...inn }: SoknadInn, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const soknad = await droppene.createDroppsoknads({
      ...valider(droppsoknadSkjema, inn),
      // Kan ikke gjettes. Den som har nøkkelen, kan se forhåndsvisningen.
      nokkel: randomBytes(16).toString("hex"),
    })
    return new StepResponse(soknad.id, soknad.id)
  },
  async (id, { container }) => {
    if (id) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.deleteDroppsoknads(id)
    }
  }
)

export const sokOmDroppWorkflow = createWorkflow("sok-om-dropp", function (inn: SoknadInn) {
  const id = opprettDroppsoknadStep(inn)
  createRemoteLinkStep(
    transform({ inn, id }, ({ inn, id }) => [
      { [BONDE_MODULE]: { bonde_id: inn.bonde_id }, [DROPP_MODULE]: { droppsoknad_id: id } },
    ])
  )
  return new WorkflowResponse(id)
})

// Én endring av en søknad: hvilken status den må ha, og hva som settes. Med bonde_id må søknaden være bondens.
type Endring = {
  id: string
  bonde_id?: string
  fra: Status[]
  sett: { status?: Status; merknad?: string | null; utkast?: Utkast; dropp_handle?: string }
}

async function lesSoknad(container: MedusaContainer, id: string, bonde_id?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "droppsoknad",
    fields: ["id", "navn", "sendes", "status", "merknad", "utkast", "dropp_handle", "bonde.id", "bonde.handle"],
    filters: { id },
  })
  const soknad = data[0]
  if (!soknad?.bonde || (bonde_id && soknad.bonde.id !== bonde_id)) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke søknaden")
  }
  return { ...soknad, bonde: soknad.bonde, utkast: soknad.utkast as Utkast | null }
}

const kreverStatus = (soknad: { status: Status }, fra: Status[]) => {
  if (!fra.includes(soknad.status)) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `Søknaden er ${STATUSORD[soknad.status]}, og kan ikke endres slik`)
  }
}

const endreDroppsoknadStep = createStep(
  "endre-droppsoknad",
  async ({ id, bonde_id, fra, sett }: Endring, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const soknad = await lesSoknad(container, id, bonde_id)
    kreverStatus(soknad, fra)
    await droppene.updateDroppsoknads({ id, ...sett })
    return new StepResponse(id, {
      id,
      status: soknad.status,
      merknad: soknad.merknad,
      utkast: soknad.utkast,
      dropp_handle: soknad.dropp_handle,
    })
  },
  async (forrige, { container }) => {
    if (forrige) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.updateDroppsoknads(forrige)
    }
  }
)

// Bonden lagrer utkastet. Det kan være halvferdig. Formen er kontrollert i ruten (utkastSkjema).
export const lagreUtkastWorkflow = createWorkflow(
  "lagre-utkast",
  function (inn: { id: string; bonde_id: string; utkast: Utkast }) {
    const id = endreDroppsoknadStep(
      transform({ inn }, ({ inn }) => ({
        id: inn.id,
        bonde_id: inn.bonde_id,
        fra: ["utkast" as const],
        sett: { utkast: inn.utkast },
      }))
    )
    return new WorkflowResponse(id)
  }
)

// Bildet i toppen må være lastet opp hit. En adresse til et annet nettsted kunne byttet innhold etter godkjenningen.
const erOpplastet = (url: string) => url.startsWith(FILADRESSE) || /^\/(?!\/)/.test(url)

// Kontrollerer at utkastet kan bli et dropp, uten å lage noe. Meldingene er skrevet for bonden.
async function kontrollerUtkast(container: MedusaContainer, utkast: Utkast | null, bonde: string) {
  if (!utkast) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Søknaden har ikke noe utkast")
  }
  const mangler = manglerIUtkast(utkast)
  if (utkast.toppbilde && !erOpplastet(utkast.toppbilde.url)) {
    mangler.push("Bildet i toppen må lastes opp på nytt.")
  }
  if (mangler.length) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, mangler.join(" "))
  }
  const dropp = tilDroppInn(utkast, bonde)
  // Reglene for et dropp, at navnet er ledig, og at sortene er godkjent i plantebiblioteket.
  await finnGrunnlagForDropp(container, dropp)
  return dropp
}

const kontrollerUtkastStep = createStep(
  "kontroller-utkast",
  async ({ id, bonde_id, fra }: { id: string; bonde_id?: string; fra: Status }, { container }) => {
    const soknad = await lesSoknad(container, id, bonde_id)
    kreverStatus(soknad, [fra])
    return new StepResponse(await kontrollerUtkast(container, soknad.utkast, soknad.bonde.handle))
  }
)

// Bonden er ferdig med utkastet. Det kontrolleres, og låses til administrator har sett på det.
export const sendTilGodkjenningWorkflow = createWorkflow(
  "send-til-godkjenning",
  function (inn: { id: string; bonde_id: string }) {
    kontrollerUtkastStep(transform({ inn }, ({ inn }) => ({ ...inn, fra: "utkast" as const })))
    const id = endreDroppsoknadStep(
      transform({ inn }, ({ inn }) => ({
        ...inn,
        fra: ["utkast" as const],
        sett: { status: "til_godkjenning" as const, merknad: null },
      }))
    )
    return new WorkflowResponse(id)
  }
)

// Bonden angrer og vil endre mer.
export const trekkDroppsoknadWorkflow = createWorkflow(
  "trekk-droppsoknad",
  function (inn: { id: string; bonde_id: string }) {
    const id = endreDroppsoknadStep(
      transform({ inn }, ({ inn }) => ({
        ...inn,
        fra: ["til_godkjenning" as const],
        sett: { status: "utkast" as const },
      }))
    )
    return new WorkflowResponse(id)
  }
)

export const behandlingSkjema = z.object({
  handling: z.enum(["godkjenn", "avvis", "legg_ut", "send_tilbake"]),
  merknad: z.string().trim().max(1000).optional(),
})

type Behandling = { id: string; handling: "godkjenn" | "avvis" | "send_tilbake"; merknad?: string }

const finnBehandlingStep = createStep("finn-behandling", async (inn: Behandling, { container }) => {
  const soknad = await lesSoknad(container, inn.id)
  const merknad = inn.merknad || null
  const endring: Endring =
    inn.handling === "godkjenn"
      ? { id: inn.id, fra: ["soknad"], sett: { status: "utkast", merknad: null, utkast: tomtUtkast(soknad) } }
      : inn.handling === "avvis"
        ? { id: inn.id, fra: ["soknad"], sett: { status: "avvist", merknad } }
        : { id: inn.id, fra: ["til_godkjenning"], sett: { status: "utkast", merknad } }
  return new StepResponse(endring)
})

// Administrator godkjenner eller avviser en søknad, eller sender et utkast tilbake til bonden.
export const behandleDroppsoknadWorkflow = createWorkflow("behandle-droppsoknad", function (inn: Behandling) {
  const id = endreDroppsoknadStep(finnBehandlingStep(inn))
  return new WorkflowResponse(id)
})

// Administrator legger ut droppet. Først nå lages det, med produkter, lager og rabatt. Går noe galt, tas alt bort
// igjen, og søknaden står som før.
export const leggUtDroppWorkflow = createWorkflow("legg-ut-dropp", function (inn: { id: string }) {
  const dropp = kontrollerUtkastStep(transform({ inn }, ({ inn }) => ({ id: inn.id, fra: "til_godkjenning" as const })))
  opprettDroppWorkflow.runAsStep({ input: dropp })
  const id = endreDroppsoknadStep(
    transform({ inn, dropp }, ({ inn, dropp }) => ({
      id: inn.id,
      fra: ["til_godkjenning" as const],
      sett: { status: "lagt_ut" as const, merknad: null, dropp_handle: dropp.handle },
    }))
  )
  return new WorkflowResponse(id)
})

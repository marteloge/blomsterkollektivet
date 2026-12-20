import { randomBytes } from "node:crypto"
import type { MedusaContainer } from "@medusajs/framework/types"
import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createRemoteLinkStep, emitEventStep } from "@medusajs/medusa/core-flows"
import { erOpplastet } from "../../lib/bilder"
import { lesSortstatus, nokkelFor } from "../../lib/sortforslag"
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

// Sortene bonden kan ha i en søknad eller et utkast: de som er godkjent i biblioteket, og de hun selv har foreslått
// og som ikke er avvist. Gir nøklene til dem som ikke er godkjent ennå.
async function kontrollerSorter(container: MedusaContainer, sorter: { art: string; sort: string }[], bonde_id: string) {
  const status = await lesSortstatus(container, sorter)
  const venter: string[] = []
  for (const sort of sorter) {
    const funnet = status.get(nokkelFor(sort))
    if (!funnet || funnet.avvist || (!funnet.klar && funnet.foreslatt_av !== bonde_id)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `${funnet?.fullt_navn ?? nokkelFor(sort)} kan ikke brukes. Den finnes ikke i plantebiblioteket, eller er ikke godkjent.`
      )
    }
    if (!funnet.klar) {
      venter.push(nokkelFor(sort))
    }
  }
  return venter
}

const opprettDroppsoknadStep = createStep(
  "opprett-droppsoknad",
  async ({ bonde_id, ...inn }: SoknadInn, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const soknad = valider(droppsoknadSkjema, inn)
    await kontrollerSorter(container, soknad.sorter, bonde_id)
    const opprettet = await droppene.createDroppsoknads({
      ...soknad,
      // JSON-kolonnen er typet som et objekt, men en liste lagres like fullt.
      sorter: soknad.sorter as unknown as Record<string, unknown>,
      // Kan ikke gjettes. Den som har nøkkelen, kan se forhåndsvisningen.
      nokkel: randomBytes(16).toString("hex"),
    })
    return new StepResponse(opprettet.id, opprettet.id)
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
  // Administrator får beskjed (src/subscribers/varsle-admin.ts).
  emitEventStep({ eventName: "droppsoknad.sendt", data: transform({ id }, ({ id }) => ({ id })) })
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
    fields: ["id", "navn", "sendes", "sorter", "status", "merknad", "utkast", "dropp_handle", "bonde.id", "bonde.handle"],
    filters: { id },
  })
  const soknad = data[0]
  if (!soknad?.bonde || (bonde_id && soknad.bonde.id !== bonde_id)) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke søknaden")
  }
  return {
    ...soknad,
    bonde: soknad.bonde,
    utkast: soknad.utkast as Utkast | null,
    sorter: (soknad.sorter as { art: string; sort: string; antall?: number }[] | null) ?? [],
  }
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

// Kontrollerer at utkastet kan bli et dropp, uten å lage noe. Meldingene er skrevet for bonden.
// Når bonden sender det til godkjenning, kan det inneholde sorter hun selv har foreslått og som venter.
// Når administrator legger det ut (strengt), må alle sortene være godkjent.
async function kontrollerUtkast(
  container: MedusaContainer,
  utkast: Utkast | null,
  bonde: { id: string; handle: string },
  strengt: boolean
) {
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
  if (strengt) {
    const status = await lesSortstatus(container, utkast.varer)
    const ikkeKlare = utkast.varer.filter((vare) => !status.get(nokkelFor(vare))?.klar)
    if (ikkeKlare.length) {
      const navn = ikkeKlare.map((vare) => status.get(nokkelFor(vare))?.fullt_navn ?? nokkelFor(vare)).join(", ")
      const avvist = ikkeKlare.some((vare) => status.get(nokkelFor(vare))?.avvist)
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Disse sortene er ikke godkjent i plantebiblioteket: ${navn}. ` +
          (avvist
            ? "Minst én er avvist, så utkastet må sendes tilbake til bonden."
            : "Godkjenn dem på siden Plantebibliotek først.")
      )
    }
  }
  const venter = strengt ? [] : await kontrollerSorter(container, utkast.varer, bonde.id)
  const dropp = tilDroppInn(utkast, bonde.handle)
  // Reglene for et dropp, at navnet er ledig, og at sortene er godkjent i plantebiblioteket.
  await finnGrunnlagForDropp(container, dropp, venter)
  return dropp
}

const kontrollerUtkastStep = createStep(
  "kontroller-utkast",
  async ({ id, bonde_id, fra }: { id: string; bonde_id?: string; fra: Status }, { container }) => {
    const soknad = await lesSoknad(container, id, bonde_id)
    kreverStatus(soknad, [fra])
    // Uten bonde_id er det administrator som legger ut.
    return new StepResponse(await kontrollerUtkast(container, soknad.utkast, soknad.bonde, !bonde_id))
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
    emitEventStep({ eventName: "droppsoknad.til_godkjenning", data: transform({ id }, ({ id }) => ({ id })) })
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
  // Hva som ble bestemt, står ikke på søknaden etterpå, så det følger med til bonden (src/subscribers/varsle-bonde.ts).
  emitEventStep({
    eventName: "droppsoknad.behandlet",
    data: transform({ inn, id }, ({ inn, id }) => ({ id, handling: inn.handling })),
  })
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
  emitEventStep({ eventName: "droppsoknad.lagt_ut", data: transform({ id }, ({ id }) => ({ id })) })
  return new WorkflowResponse(id)
})

import { randomBytes } from "node:crypto"
import type { MedusaContainer } from "@medusajs/framework/types"
import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createRemoteLinkStep, emitEventStep } from "@medusajs/medusa/core-flows"
import { erOpplastet } from "../../lib/bilder"
import { lesSortstatus, nokkelFor } from "../../lib/sortforslag"
import { feil, feilAv } from "../../lib/tekster"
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

type SoknadInn = z.input<typeof droppsoknadSkjema> & { bonde_id: string }

// Sortene bonden kan ha i en søknad eller et utkast: de som er godkjent i biblioteket, og de hun selv har foreslått
// og som ikke er avvist. Gir nøklene til dem som ikke er godkjent ennå.
async function kontrollerSorter(container: MedusaContainer, sorter: { art: string; sort: string }[], bonde_id: string) {
  const status = await lesSortstatus(container, sorter)
  const venter: string[] = []
  for (const sort of sorter) {
    const funnet = status.get(nokkelFor(sort))
    if (!funnet || funnet.avvist || (!funnet.klar && funnet.foreslatt_av !== bonde_id)) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.sortKanIkkeBrukes", {
        sort: funnet?.fullt_navn ?? nokkelFor(sort),
      })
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

// Det bonden skrev i søknaden. Når hun retter den, tas det vare på slik det var (droppsoknad.forrige).
type Soknadsfelt = {
  navn: string
  sendes: string
  sorter: Record<string, unknown>
  prising: string | null
  sending: string | null
  pakking: string | null
  innhold: string
}

// Én endring av en søknad: hvilken status den må ha, og hva som settes. Med bonde_id må søknaden være bondens.
type Endring = {
  id: string
  bonde_id?: string
  fra: Status[]
  sett: Partial<Soknadsfelt> & {
    status?: Status
    merknad?: string | null
    utkast?: Utkast
    dropp_handle?: string
    rettet_at?: Date
    forrige?: Record<string, unknown>
  }
}

async function lesSoknad(container: MedusaContainer, id: string, bonde_id?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "droppsoknad",
    fields: [
      "id", "navn", "sendes", "sorter", "innhold", "prising", "sending", "pakking", "status", "merknad", "utkast",
      "dropp_handle", "rettet_at", "forrige", "bonde.id", "bonde.handle",
    ],
    filters: { id },
  })
  const soknad = data[0]
  if (!soknad?.bonde || (bonde_id && soknad.bonde.id !== bonde_id)) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeSoknaden")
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
    throw feil(MedusaError.Types.NOT_ALLOWED, `feil.soknadKanIkkeEndres.${soknad.status}`)
  }
}

const endreDroppsoknadStep = createStep(
  "endre-droppsoknad",
  async ({ id, bonde_id, fra, sett }: Endring, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const soknad = await lesSoknad(container, id, bonde_id)
    kreverStatus(soknad, fra)
    await droppene.updateDroppsoknads({ id, ...sett })
    // Det som var før, for feltene som ble satt. Går resten av arbeidsflyten galt, settes de tilbake.
    const forrige: Record<string, unknown> = { id }
    for (const felt of Object.keys(sett)) {
      forrige[felt] = soknad[felt as keyof typeof soknad] ?? null
    }
    return new StepResponse(id, forrige)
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
    throw feil(MedusaError.Types.INVALID_DATA, "feil.ingenUtkast")
  }
  const mangler = manglerIUtkast(utkast)
  if (utkast.toppbilde && !erOpplastet(utkast.toppbilde.url)) {
    mangler.push({ nokkel: "feil.toppbildet" })
  }
  if (mangler.length) {
    throw feilAv(MedusaError.Types.INVALID_DATA, mangler)
  }
  // Strengt er når administrator legger ut droppet. Meldingene er til henne, på norsk.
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

// Bonden trekker søknaden mens den venter på svar, eller mens hun er bedt om å rette den. Den står igjen som trukket,
// så hun ser hva hun søkte om. Vil hun likevel ha droppet, søker hun på nytt.
export const trekkSoknadWorkflow = createWorkflow(
  "trekk-soknad",
  function (inn: { id: string; bonde_id: string }) {
    const id = endreDroppsoknadStep(
      transform({ inn }, ({ inn }) => ({
        ...inn,
        fra: ["soknad" as const, "rettes" as const],
        sett: { status: "trukket" as const },
      }))
    )
    return new WorkflowResponse(id)
  }
)

// Bonden har rettet søknaden etter beskjeden fra administrator, og sender den på nytt. Det samme skjemaet som da hun
// søkte, kontrollert på samme måte. Beskjeden står igjen, og søknaden slik den var, tas vare på, så administrator
// ser hva hun ba om og hva som er endret.
const finnRettingStep = createStep(
  "finn-retting",
  async ({ id, bonde_id, ...inn }: SoknadInn & { id: string }, { container }) => {
    const soknad = await lesSoknad(container, id, bonde_id)
    kreverStatus(soknad, ["rettes"])
    const rettet = valider(droppsoknadSkjema, inn)
    await kontrollerSorter(container, rettet.sorter, bonde_id)
    const endring: Endring = {
      id,
      bonde_id,
      fra: ["rettes"],
      sett: {
        ...rettet,
        sorter: rettet.sorter as unknown as Record<string, unknown>,
        status: "soknad",
        rettet_at: new Date(),
        forrige: {
          navn: soknad.navn,
          sendes: soknad.sendes,
          sorter: soknad.sorter,
          prising: soknad.prising,
          sending: soknad.sending,
          pakking: soknad.pakking,
          innhold: soknad.innhold,
        },
      },
    }
    return new StepResponse(endring)
  }
)

export const rettSoknadWorkflow = createWorkflow("rett-soknad", function (inn: SoknadInn & { id: string }) {
  const id = endreDroppsoknadStep(finnRettingStep(inn))
  // Administrator får beskjed (src/subscribers/varsle-admin.ts).
  emitEventStep({ eventName: "droppsoknad.rettet", data: transform({ id }, ({ id }) => ({ id })) })
  return new WorkflowResponse(id)
})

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

// be_om_retting: søknaden går tilbake til bonden, som retter den og sender den på nytt. Beskjeden må sies.
export const behandlingSkjema = z
  .object({
    handling: z.enum(["godkjenn", "avvis", "legg_ut", "send_tilbake", "be_om_retting"]),
    merknad: z.string().trim().max(1000).optional(),
  })
  .refine((b) => b.handling !== "be_om_retting" || !!b.merknad, {
    message: "Skriv hva bonden skal rette",
    path: ["merknad"],
  })

type Behandling = {
  id: string
  handling: "godkjenn" | "avvis" | "send_tilbake" | "be_om_retting"
  merknad?: string
}

const finnBehandlingStep = createStep("finn-behandling", async (inn: Behandling, { container }) => {
  const soknad = await lesSoknad(container, inn.id)
  const merknad = inn.merknad || null
  const endringer: Record<Behandling["handling"], Endring> = {
    godkjenn: { id: inn.id, fra: ["soknad"], sett: { status: "utkast", merknad: null, utkast: tomtUtkast(soknad) } },
    avvis: { id: inn.id, fra: ["soknad"], sett: { status: "avvist", merknad } },
    be_om_retting: { id: inn.id, fra: ["soknad"], sett: { status: "rettes", merknad } },
    send_tilbake: { id: inn.id, fra: ["til_godkjenning"], sett: { status: "utkast", merknad } },
  }
  return new StepResponse(endringer[inn.handling])
})

// Administrator godkjenner, avviser eller ber bonden rette en søknad, eller sender et utkast tilbake til bonden.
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

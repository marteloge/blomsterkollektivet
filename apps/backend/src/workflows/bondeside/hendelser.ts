import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { osloDato } from "../../lib/folging"
import { tilHandle } from "../../lib/handle"
import { feil } from "../../lib/tekster"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { flyttPameldingerStep, varsleOmEndringStep } from "../pamelding/endret-hendelse"
import type { HendelseEndring, NyHendelse } from "./skjema"

// HENDELSENE under «Hva skjer» på bondens side: kurs, åpen hage, selvplukk, marked.
// Har hendelsen påmeldinger (bolk 4), følger de med når datoen eller klokkeslettet endres, og de som er påmeldt,
// får e-post om ny tid eller om at det er avlyst (src/workflows/pamelding/endret-hendelse.ts).

// Påmelding her gjelder det man kommer på med plass: kurs, selvplukk og åpen hage. Marked og annet har ikke plasser.
const MED_PAMELDING = ["kurs", "selvplukk", "aapen_hage"]

// Nok til et travelt år med ukentlige hendelser lagt inn hver for seg. Taket hindrer at én konto fyller tabellen.
const MAKS = 300

type Hendelsefelt = Required<NyHendelse>

// Feltene som henger sammen. En endring kan sende bare noen av dem, så de kontrolleres på resultatet.
function kontroller(h: Hendelsefelt) {
  if (h.gjentas !== "nei" && (!h.gjentas_til || h.gjentas_til < h.dato)) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.side.gjentasTil")
  }
  if (h.sted === "annet" && !h.sted_tekst) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.side.stedTekst")
  }
  if (h.pamelding === "lenke" && !h.lenke) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.side.lenke")
  }
  if (h.fra && h.til && h.til <= h.fra) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.side.tilForFra")
  }
  if (h.pamelding === "her" && !MED_PAMELDING.includes(h.type)) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.pamelding.type")
  }
}

// Det som ikke gjelder lenger, tømmes, så siden ikke viser en gammel sluttdato eller lenke.
const ryddet = (h: Hendelsefelt) => ({
  ...h,
  gjentas_til: h.gjentas === "nei" ? null : h.gjentas_til,
  sted_tekst: h.sted === "annet" ? h.sted_tekst : null,
  lenke: h.pamelding === "lenke" ? h.lenke : null,
})

const FELT = [
  "type", "tittel", "tekst", "dato", "fra", "til", "gjentas", "gjentas_til", "sted", "sted_tekst", "pris", "plasser",
  "pamelding", "lenke", "bilde", "bilde_fokus",
] as const

async function finnHendelse(bonder: BondeService, id: string, bonde_id: string) {
  const [hendelse] = await bonder.listHendelses({ id, bonde_id }, { take: 1 })
  if (!hendelse) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeHendelsen")
  }
  return hendelse
}

// varsle: false når hendelsen ikke skal varsles til følgerne ennå (lagt inn gjennom API-et, venter på bonden).
type NyInn = NyHendelse & { bonde_id: string; varsle?: boolean }

const opprettHendelseStep = createStep(
  "opprett-hendelse",
  async ({ bonde_id, varsle: _varsle, ...inn }: NyInn, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const [, antall] = await bonder.listAndCountHendelses({ bonde_id }, { take: 1 })
    if (antall >= MAKS) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.side.forMangeHendelser", { antall: MAKS })
    }
    const hendelse = inn as Hendelsefelt
    kontroller(hendelse)
    // Adressen er tittelen. Finnes den alt hos bonden, får den et tall etter: «kransekurs-2».
    const tatt = new Set(
      (await bonder.listHendelses({ bonde_id }, { select: ["handle"], take: MAKS })).map((h) => h.handle)
    )
    const grunn = tilHandle(hendelse.tittel) || "hendelse"
    let handle = grunn
    for (let n = 2; tatt.has(handle); n++) {
      handle = `${grunn}-${n}`
    }
    const ny = await bonder.createHendelses({ bonde_id, handle, ...ryddet(hendelse) })
    return new StepResponse(ny.id, ny.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDE_MODULE) as BondeService).deleteHendelses(id)
    }
  }
)

export const opprettHendelseWorkflow = createWorkflow(
  "opprett-hendelse",
  function (inn: NyInn) {
    const id = opprettHendelseStep(inn)
    // En hendelse fram i tid blir e-post til dem som følger bonden med «hendelser» på. Endringer sender ingenting.
    when({ inn }, ({ inn }) => inn.varsle !== false && inn.dato >= osloDato()).then(() => {
      emitEventStep({ eventName: "hendelse.lagt_ut", data: transform({ id }, ({ id }) => ({ id })) })
    })
    return new WorkflowResponse(id)
  }
)

type Endring = HendelseEndring & { id: string; bonde_id: string }

const oppdaterHendelseStep = createStep(
  "oppdater-hendelse",
  async ({ id, bonde_id, ...endring }: Endring, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const forrige = await finnHendelse(bonder, id, bonde_id)
    const gammel = Object.fromEntries(FELT.map((felt) => [felt, forrige[felt]])) as Hendelsefelt
    const sendt = Object.fromEntries(Object.entries(endring).filter(([, verdi]) => verdi !== undefined))
    const ny = { ...gammel, ...sendt } as Hendelsefelt
    kontroller(ny)
    const lagret = ryddet(ny)
    await bonder.updateHendelses({ id, ...lagret })
    return new StepResponse({ id, bonde_id, gammel: { id, ...gammel }, ny: { id, ...lagret } }, { id, ...gammel })
  },
  async (forrige, { container }) => {
    if (forrige) {
      await (container.resolve(BONDE_MODULE) as BondeService).updateHendelses(forrige)
    }
  }
)

export const oppdaterHendelseWorkflow = createWorkflow("oppdater-hendelse", function (inn: Endring) {
  const endret = oppdaterHendelseStep(inn)
  const pameldinger = flyttPameldingerStep(
    transform({ endret }, ({ endret }) => ({
      hendelse_id: endret.id,
      bonde_id: endret.bonde_id,
      gammel: endret.gammel,
      ny: endret.ny,
    }))
  )
  varsleOmEndringStep(pameldinger)
  return new WorkflowResponse(transform({ endret }, ({ endret }) => endret.id))
})

const slettHendelseStep = createStep(
  "slett-hendelse",
  async ({ id, bonde_id }: { id: string; bonde_id: string }, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const hendelse = await finnHendelse(bonder, id, bonde_id)
    await bonder.softDeleteHendelses(id)
    const gammel = { id, ...(Object.fromEntries(FELT.map((felt) => [felt, hendelse[felt]])) as Hendelsefelt) }
    return new StepResponse({ id, bonde_id, gammel }, id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDE_MODULE) as BondeService).restoreHendelses(id)
    }
  }
)

export const slettHendelseWorkflow = createWorkflow(
  "slett-hendelse",
  function (inn: { id: string; bonde_id: string }) {
    const slettet = slettHendelseStep(inn)
    // Alle som er påmeldt fram i tid, meldes av med grunnen «avlyst» og får e-post.
    const pameldinger = flyttPameldingerStep(
      transform({ slettet }, ({ slettet }) => ({
        hendelse_id: slettet.id,
        bonde_id: slettet.bonde_id,
        gammel: slettet.gammel,
        ny: null,
      }))
    )
    varsleOmEndringStep(pameldinger)
    return new WorkflowResponse(transform({ slettet }, ({ slettet }) => slettet.id))
  }
)

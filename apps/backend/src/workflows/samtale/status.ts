import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendMeldtSamtaleTilAdmin } from "../../lib/epost/samtale"
import { lesBondeTilSamtale, samtaleService } from "../../lib/samtale"
import { feil } from "../../lib/tekster"
import { FORESPORSEL_MODULE } from "../../modules/foresporsel"
import type ForesporselService from "../../modules/foresporsel/service"
import type { Lukker, Melder } from "../../modules/samtale/models/felles"
import type { Samtalerad } from "../../modules/samtale/service"
import { leggTilMeldingStep } from "./skriv"

// STATUSEN PÅ EN SAMTALE: lest, lukket og åpnet, meldt inn til oss, og det Marte gjør med en innmeldt samtale.
// Tilgangen er sjekket av ruten. Lukking og åpning gir en systemlinje i samtalen, så begge ser hva som skjedde.

type Endring = Partial<
  Pick<Samtalerad, "status" | "lukket_av" | "meldt_at" | "meldt_av" | "meldt_grunn" | "ulest_bonde" | "ulest_kunde">
>

// Endrer feltene og husker hva de var, så de kan settes tilbake når resten feiler.
const endreSamtaleStep = createStep(
  "endre-samtale",
  async ({ id, endring }: { id: string; endring: Endring }, { container }) => {
    const service = samtaleService(container)
    const [s] = await service.listSamtales({ id }, { take: 1 })
    if (!s) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.samtale.fantIkke")
    }
    const forrige = Object.fromEntries(Object.keys(endring).map((k) => [k, s[k as keyof Endring]])) as Endring
    await service.updateSamtales({ id, ...endring })
    return new StepResponse({ id }, { id, ...forrige })
  },
  async (forrige, { container }) => {
    if (forrige) {
      await samtaleService(container).updateSamtales(forrige)
    }
  }
)

type Forrige = { id: string; status: "sendt"; lest_at: Date | null }

// Bonden åpner en samtale om en forespørsel: mottakerstatusen «sendt» blir «lest», som da hun åpnet den i den gamle
// innboksen. Svart og avslått står.
const merkForesporselLestStep = createStep(
  "merk-foresporsel-lest",
  async ({ samtale, hvem }: { samtale: Samtalerad; hvem: "bonde" | "kunde" }, { container }) => {
    if (hvem !== "bonde" || samtale.type !== "foresporsel" || !samtale.kontekst_id) {
      return new StepResponse(null, null)
    }
    const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
    const [m] = await tjeneste.listForesporselMottakers({ id: samtale.kontekst_id, bonde_id: samtale.bonde_id }, { take: 1 })
    if (m?.status !== "sendt") {
      return new StepResponse(null, null)
    }
    await tjeneste.updateForesporselMottakers({ id: m.id, status: "lest", lest_at: new Date() })
    const forrige: Forrige = { id: m.id, status: "sendt", lest_at: m.lest_at }
    return new StepResponse(null, forrige)
  },
  async (forrige, { container }) => {
    if (forrige) {
      const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
      await tjeneste.updateForesporselMottakers(forrige)
    }
  }
)

// LEST: uleste for den som leser, settes til null. Ingenting skjer når det ikke var noen.
export const markerSamtaleLestWorkflow = createWorkflow(
  "marker-samtale-lest",
  function (inn: { samtale: Samtalerad; hvem: "bonde" | "kunde" }) {
    when("har-uleste", { inn }, ({ inn }) =>
      inn.hvem === "bonde" ? inn.samtale.ulest_bonde > 0 : inn.samtale.ulest_kunde > 0
    ).then(() => {
      endreSamtaleStep(
        transform({ inn }, ({ inn }) => ({
          id: inn.samtale.id,
          endring: inn.hvem === "bonde" ? { ulest_bonde: 0 } : { ulest_kunde: 0 },
        }))
      )
    })
    merkForesporselLestStep(inn)
    return new WorkflowResponse({ ok: true })
  }
)

// LUKK OG ÅPNE. av er hvem som gjør det: bonden, eller Marte («admin») når hun lukker en innmeldt samtale. Bonden kan
// bare åpne en samtale hun selv lukket. En samtale Marte lukket, står lukket.
type Statusinn = { samtale: Samtalerad; status: "apen" | "lukket"; av: Lukker }

const kontrollerApningStep = createStep("kontroller-apning", async ({ samtale, status, av }: Statusinn) => {
  if (status === "apen" && samtale.status === "lukket" && samtale.lukket_av !== av) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.samtale.kanIkkeApnes")
  }
  return new StepResponse(null)
})

export const settSamtalestatusWorkflow = createWorkflow("sett-samtalestatus", function (inn: Statusinn) {
  kontrollerApningStep(inn)
  when("status-endres", { inn }, ({ inn }) => inn.samtale.status !== inn.status).then(() => {
    endreSamtaleStep(
      transform({ inn }, ({ inn }) => ({
        id: inn.samtale.id,
        endring: { status: inn.status, lukket_av: inn.status === "lukket" ? inn.av : null },
      }))
    )
    leggTilMeldingStep(
      transform({ inn }, ({ inn }) => ({
        samtale_id: inn.samtale.id,
        melding: {
          fra: "system" as const,
          tekst: null,
          system_nokkel: inn.status === "lukket" ? "samtale.lukket" : "samtale.apnet",
          system_verdier: { av: inn.av },
        },
      }))
    )
  })
  return new WorkflowResponse({ ok: true })
})

// MELD INN: bonden eller kunden mener samtalen bryter reglene. Marte får e-post og varsel i admin, og bare nå kan hun
// se samtalen. Har den samme parten meldt den inn alt, er svaret en feil. Har den andre parten meldt den, er svaret
// det samme som ellers, så ingen får vite at den andre har meldt. Innmeldingen som står, endres ikke, men Marte får
// beskjed om den nye grunnen også.
type Meldinn = { samtale: Samtalerad; av: Melder; grunn: string }

const kontrollerMeldSamtaleStep = createStep("kontroller-meld-samtale", async ({ samtale, av }: Meldinn) => {
  if (samtale.meldt_at && samtale.meldt_av === av) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.samtale.alleredeMeldt")
  }
  return new StepResponse(null)
})

const varsleOmMeldtSamtaleStep = createStep("varsle-om-meldt-samtale", async ({ samtale, av, grunn }: Meldinn, { container }) => {
  const bonde = await lesBondeTilSamtale(container, samtale.bonde_id)
  await sendMeldtSamtaleTilAdmin(container, {
    samtale_id: samtale.id,
    av,
    merke: bonde?.merke ?? "",
    navn: samtale.kunde_navn,
    emne: samtale.emne,
    grunn,
  })
  return new StepResponse(null)
})

export const meldSamtaleWorkflow = createWorkflow("meld-samtale", function (inn: Meldinn) {
  kontrollerMeldSamtaleStep(inn)
  when("ikke-meldt", { inn }, ({ inn }) => !inn.samtale.meldt_at).then(() => {
    endreSamtaleStep(
      transform({ inn }, ({ inn }) => ({
        id: inn.samtale.id,
        endring: { meldt_at: new Date(), meldt_av: inn.av, meldt_grunn: inn.grunn },
      }))
    )
  })
  varsleOmMeldtSamtaleStep(inn)
  return new WorkflowResponse({ ok: true })
})

// MARTE: lukker samtalen, eller avviser innmeldingen. Begge tar samtalen ut av listen hennes, så hun ikke ser den mer
// enn hun må. Lukker hun, får samtalen en systemlinje, og bare hun kan åpne den igjen (det gjør hun ikke i dag).
export const behandleMeldtSamtaleWorkflow = createWorkflow(
  "behandle-meldt-samtale",
  function (inn: { samtale: Samtalerad; handling: "lukk" | "avvis" }) {
    endreSamtaleStep(
      transform({ inn }, ({ inn }) => ({
        id: inn.samtale.id,
        endring: {
          meldt_at: null,
          meldt_av: null,
          meldt_grunn: null,
          ...(inn.handling === "lukk" ? { status: "lukket" as const, lukket_av: "admin" as const } : {}),
        },
      }))
    )
    when("lukkes", { inn }, ({ inn }) => inn.handling === "lukk" && inn.samtale.status !== "lukket").then(() => {
      leggTilMeldingStep(
        transform({ inn }, ({ inn }) => ({
          samtale_id: inn.samtale.id,
          melding: { fra: "system" as const, tekst: null, system_nokkel: "samtale.lukket", system_verdier: { av: "admin" } },
        }))
      )
    })
    return new WorkflowResponse({ ok: true })
  }
)

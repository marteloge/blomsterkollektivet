import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { nyNokkel } from "../../lib/folging"
import {
  type Bondedata,
  type Hendelsesdata,
  type Pameldingsdata,
  sendBekreftelse,
  sendNyPameldingTilBonden,
} from "../../lib/epost/pamelding"
import { erApen, erGang, iOslo, lesBondenTil, lesHendelse, pameldingService } from "../../lib/pamelding"
import { feil, sprakFra } from "../../lib/tekster"
import { lagSamtaleStep } from "../samtale/start"
import type { Pameldingsskjema } from "./skjema"

// PÅMELDING fra bondens side: «Meld deg på» på en hendelse der bonden har valgt «Påmelding her». Hun melder seg på
// én gang (dato), og bare så mange plasser som er ledige. Det er ingen venteliste: er det fullt, sier vi det.
// Etterpå får hun en bekreftelse med lenken til påmeldingen, og bonden får beskjed. Påmeldingen er gratis
// (docs/prismodell.md). Prisen som står på hendelsen, gjør de opp seg imellom. Har hun skrevet en melding, blir den
// første melding i en samtale i innboksen. Uten melding lages samtalen først når noen skriver.

type Inn = Omit<Pameldingsskjema, "felle"> & {
  handle: string
  hendelse_id: string
  sprak: string
  kunde_id: string | null
}

const finnHendelseStep = createStep("finn-hendelse", async (inn: Inn, { container }) => {
  const bonde = await lesBondenTil(container, { handle: inn.handle, status: "godkjent" })
  if (!bonde) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBonden")
  }
  const hendelse = await lesHendelse(container, { id: inn.hendelse_id, bonde_id: bonde.id })
  if (!hendelse) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.pamelding.fantIkkeHendelsen")
  }
  if (hendelse.pamelding !== "her") {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.pamelding.ikkeApen")
  }
  if (!erGang(hendelse, inn.dato)) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.pamelding.ukjentDato")
  }
  if (!erApen(inn.dato, hendelse.fra, iOslo())) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.pamelding.forSent")
  }
  return new StepResponse({ bonde, hendelse })
})

type Lagre = { inn: Inn; bonde_id: string; plasser: number | null }

const lagrePameldingStep = createStep(
  "lagre-pamelding",
  async ({ inn, bonde_id, plasser }: Lagre, { container }) => {
    const utfall = await pameldingService(container).meldPa(
      {
        hendelse_id: inn.hendelse_id,
        bonde_id,
        dato: inn.dato,
        navn: inn.navn,
        epost: inn.epost,
        telefon: inn.telefon,
        antall: inn.antall,
        melding: inn.melding,
        nokkel: nyNokkel(),
        sprak: sprakFra(inn.sprak),
        kunde_id: inn.kunde_id,
      },
      plasser,
    )
    if (!utfall.ok) {
      if (utfall.grunn === "allerede") {
        throw feil(MedusaError.Types.NOT_ALLOWED, "feil.pamelding.allerede")
      }
      throw utfall.ledige > 0
        ? feil(MedusaError.Types.NOT_ALLOWED, "feil.pamelding.forFa", { ledige: utfall.ledige })
        : feil(MedusaError.Types.NOT_ALLOWED, "feil.pamelding.fullt")
    }
    return new StepResponse({ pamelding: utfall.pamelding, tatt: utfall.tatt }, utfall.pamelding.id)
  },
  async (id, { container }) => {
    if (id) {
      await pameldingService(container).deletePameldings(id)
    }
  },
)

type Epostinn = { pamelding: Pameldingsdata; hendelse: Hendelsesdata; bonde: Bondedata; tatt: number }

// E-postene sendes etter at påmeldingen er lagret. sendEpost (src/lib/varsel.ts) logger det som ikke kommer fram,
// og påmeldingen står likevel.
const sendPameldingsepostStep = createStep("send-pameldingsepost", async (inn: Epostinn, { container }) => {
  await Promise.all([sendBekreftelse(container, inn), sendNyPameldingTilBonden(container, inn)])
  return new StepResponse(null)
})

export const meldPaWorkflow = createWorkflow("meld-pa", function (inn: Inn) {
  const { bonde, hendelse } = finnHendelseStep(inn)
  const lagret = lagrePameldingStep(
    transform({ inn, bonde, hendelse }, ({ inn, bonde, hendelse }) => ({
      inn,
      bonde_id: bonde.id,
      plasser: hendelse.plasser ?? null,
    })),
  )
  sendPameldingsepostStep(
    transform({ bonde, hendelse, lagret }, ({ bonde, hendelse, lagret }) => ({
      bonde,
      hendelse,
      pamelding: lagret.pamelding,
      tatt: lagret.tatt,
    })),
  )
  when("har-melding", { lagret }, ({ lagret }) => !!lagret.pamelding.melding?.trim()).then(() => {
    lagSamtaleStep(
      transform({ lagret, hendelse }, ({ lagret, hendelse }) => {
        const p = lagret.pamelding
        return {
          grunnlag: {
            bonde_id: p.bonde_id,
            type: "pamelding" as const,
            kontekst_id: p.id,
            emne: hendelse.tittel,
            kunde_customer_id: p.kunde_id,
            kunde_epost: p.epost,
            kunde_navn: p.navn,
            kunde_sprak: p.sprak,
            kunde_telefon: p.telefon,
          },
          forste: { fra: "kunde" as const, tekst: p.melding!.trim() },
          // Bonden får meldingen i e-posten om påmeldingen.
          valg: { bonden_varslet: true },
        }
      })
    )
  })
  return new WorkflowResponse(
    transform({ lagret }, ({ lagret }) => ({ nokkel: lagret.pamelding.nokkel, tatt: lagret.tatt })),
  )
})

import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sammeNokkel } from "../../lib/kasse"
import { lesEnOrdre } from "../../lib/ordre"
import {
  foresporselgrunnlag,
  type Grunnlag,
  nySamtalenokkel,
  ordregrunnlag,
  pameldingsgrunnlag,
  samtaleService,
} from "../../lib/samtale"
import { feil } from "../../lib/tekster"
import type { Lagevalg, NyMelding } from "../../modules/samtale/service"

// START EN SAMTALE om noe som finnes fra før, eller finn den som er der: en bestilling, en mottaker av en forespørsel
// eller en påmelding. Hvem som spør, avgjør tilgangen, og alt annet enn tilgang gir «fant ikke»:
// - bonden: bestillingen må høre til et dropp hun eier (samme sjekk som lesEnOrdre), forespørselen må være sendt til henne;
// - kunden på Min side: ordren må være lagt inn av kontoen;
// - kvitteringen: kontoen som bestilte, eller nøkkelen fra lenken, som GET /store/bestilling/:id;
// - påmeldingen: nøkkelen fra påmeldingslenken.
// Samtalen lages uten meldinger. Den første kommer når noen skriver (src/workflows/samtale/skriv.ts).

export type Tilgang =
  | { bonde_id: string }
  | { customer_id: string }
  | { kvittering: string | null; customer_id: string | null }
  | { pamelding_nokkel: string }

type Inn = { type: "ordre" | "foresporsel" | "pamelding"; kontekst_id: string; tilgang: Tilgang }

const finnSamtalegrunnlagStep = createStep("finn-samtalegrunnlag", async ({ type, kontekst_id, tilgang }: Inn, { container }) => {
  if (type === "ordre") {
    const ikke = () => feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
    if ("bonde_id" in tilgang) {
      await lesEnOrdre(container, tilgang.bonde_id, kontekst_id)
    }
    const funnet = await ordregrunnlag(container, kontekst_id)
    if (!funnet) {
      throw ikke()
    }
    if ("kvittering" in tilgang) {
      const sin = !!tilgang.customer_id && funnet.customer_id === tilgang.customer_id
      if (!sin && !sammeNokkel(funnet.nokkel, tilgang.kvittering)) {
        throw ikke()
      }
    } else if ("customer_id" in tilgang && funnet.customer_id !== tilgang.customer_id) {
      throw ikke()
    }
    if ("bonde_id" in tilgang && funnet.grunnlag.bonde_id !== tilgang.bonde_id) {
      throw ikke()
    }
    return new StepResponse(funnet.grunnlag)
  }
  if (type === "foresporsel") {
    const g = await foresporselgrunnlag(container, kontekst_id)
    if (!g || !("bonde_id" in tilgang) || g.bonde_id !== tilgang.bonde_id) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.foresporsel.fantIkke")
    }
    return new StepResponse(g)
  }
  const g = "pamelding_nokkel" in tilgang ? await pameldingsgrunnlag(container, { nokkel: tilgang.pamelding_nokkel }) : null
  if (!g) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.pamelding.fantIkke")
  }
  return new StepResponse(g)
})

// valg: se Lagevalg i src/modules/samtale/service.ts. Uten første melding er samtalen tom og skjult i listene til
// noen skriver, med mindre den er synlig.
export type Laginn = { grunnlag: Grunnlag; forste: NyMelding | null; valg: Lagevalg }

// Finner eller lager samtalen. Lages den her og resten feiler, slettes den igjen.
export const lagSamtaleStep = createStep(
  "lag-samtale",
  async ({ grunnlag, forste, valg }: Laginn, { container }) => {
    const { samtale, ny } = await samtaleService(container).finnEllerLag(
      { ...grunnlag, nokkel: nySamtalenokkel() },
      forste,
      valg
    )
    return new StepResponse({ id: samtale.id, nokkel: samtale.nokkel, ny }, ny ? samtale.id : null)
  },
  async (id, { container }) => {
    if (id) {
      await samtaleService(container).deleteSamtales(id)
    }
  }
)

export const startSamtaleWorkflow = createWorkflow("start-samtale", function (inn: Inn) {
  const grunnlag = finnSamtalegrunnlagStep(inn)
  const samtale = lagSamtaleStep(
    transform({ grunnlag }, ({ grunnlag }) => ({ grunnlag, forste: null, valg: {} }))
  )
  return new WorkflowResponse(transform({ samtale }, ({ samtale }) => ({ id: samtale.id, nokkel: samtale.nokkel })))
})

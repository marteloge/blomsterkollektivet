import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { samtaleService, tilMelding } from "../../lib/samtale"
import { feil } from "../../lib/tekster"
import { FORESPORSEL_MODULE } from "../../modules/foresporsel"
import type ForesporselService from "../../modules/foresporsel/service"
import type { NyMelding } from "../../modules/samtale/service"

// SKRIV I EN SAMTALE: bonden eller kunden sender en melding. Tilgangen er sjekket av ruten (finnForBonde, finnForKunde,
// finnMedNokkel i src/lib/samtale.ts), og grensen for kunden også (src/lib/grense.ts). En lukket samtale tar ikke imot
// meldinger. Mottakeren får e-post fra jobben (src/workflows/samtale/varsle.ts), høyst én per kvarter.
// Skriver bonden i en samtale om en forespørsel, er forespørselen svart (mottakerstatusen «svart»).

export const leggTilMeldingStep = createStep(
  "legg-til-melding",
  async ({ samtale_id, melding }: { samtale_id: string; melding: NyMelding }, { container }) => {
    const utfall = await samtaleService(container).leggTilMelding(samtale_id, melding)
    if (!utfall.ok) {
      throw utfall.grunn === "lukket"
        ? feil(MedusaError.Types.NOT_ALLOWED, "feil.samtale.lukket")
        : feil(MedusaError.Types.NOT_FOUND, "feil.samtale.fantIkke")
    }
    return new StepResponse(tilMelding(utfall.melding), utfall.melding.id)
  },
  async (id, { container }) => {
    if (id) {
      await samtaleService(container).fjernMelding(id)
    }
  }
)

type Forrige = { id: string; status: "sendt" | "lest"; lest_at: Date | null; besvart_at: Date | null }

const merkForesporselSvartStep = createStep(
  "merk-foresporsel-svart",
  async ({ samtale_id, fra }: { samtale_id: string; fra: string }, { container }) => {
    if (fra !== "bonde") {
      return new StepResponse(null, null)
    }
    const [s] = await samtaleService(container).listSamtales({ id: samtale_id }, { take: 1 })
    if (s?.type !== "foresporsel" || !s.kontekst_id) {
      return new StepResponse(null, null)
    }
    const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
    const [m] = await tjeneste.listForesporselMottakers({ id: s.kontekst_id, bonde_id: s.bonde_id }, { take: 1 })
    if (!m || (m.status !== "sendt" && m.status !== "lest")) {
      return new StepResponse(null, null)
    }
    const na = new Date()
    await tjeneste.updateForesporselMottakers({ id: m.id, status: "svart", lest_at: m.lest_at ?? na, besvart_at: na })
    const forrige: Forrige = { id: m.id, status: m.status, lest_at: m.lest_at, besvart_at: m.besvart_at }
    return new StepResponse(null, forrige)
  },
  async (forrige, { container }) => {
    if (forrige) {
      const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
      await tjeneste.updateForesporselMottakers(forrige)
    }
  }
)

type Inn = { samtale_id: string; fra: "bonde" | "kunde"; tekst: string }

export const skrivMeldingWorkflow = createWorkflow("skriv-melding", function (inn: Inn) {
  const melding = leggTilMeldingStep(
    transform({ inn }, ({ inn }) => ({ samtale_id: inn.samtale_id, melding: { fra: inn.fra, tekst: inn.tekst } }))
  )
  merkForesporselSvartStep(inn)
  return new WorkflowResponse(melding)
})

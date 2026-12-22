import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { samtaleService } from "../../lib/samtale"
import type { Samtaletype, Systemnokkel } from "../../modules/samtale/models/felles"

// SYSTEMLINJE i samtalen om en ting, når samtalen finnes: «Pakken er sendt, sporingsnummer X» for en bestilling
// (src/workflows/ordre/ordre.ts). Finnes den ikke, lages ingen. Lagret som en nøkkel med verdier og oversatt der den
// vises. En linje kommer også i en lukket samtale.

type Inn = {
  bonde_id: string
  type: Samtaletype
  kontekst_id: string
  nokkel: Systemnokkel
  verdier: Record<string, string | number>
}

export const leggTilSystemlinjeStep = createStep(
  "legg-til-systemlinje",
  async ({ bonde_id, type, kontekst_id, nokkel, verdier }: Inn, { container }) => {
    const service = samtaleService(container)
    const [s] = await service.listSamtales({ bonde_id, type, kontekst_id }, { take: 1, select: ["id"] })
    if (!s) {
      return new StepResponse({ lagt_til: false }, null)
    }
    const utfall = await service.leggTilMelding(s.id, {
      fra: "system",
      tekst: null,
      system_nokkel: nokkel,
      system_verdier: verdier,
    })
    return new StepResponse({ lagt_til: utfall.ok }, utfall.ok ? utfall.melding.id : null)
  },
  async (id, { container }) => {
    if (id) {
      await samtaleService(container).fjernMelding(id)
    }
  }
)

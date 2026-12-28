import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { hentKortfarge } from "../../lib/kortfarge"

// Kortfargen til toppbildet (src/lib/kortfarge.ts), regnet ut når bildet eller fokuset endres. Steget feiler aldri:
// kan bildet ikke leses, blir fargen null, og droppet lagres som før. Det endrer ingenting, så det har ingen
// kompensasjon. null inn betyr at det ikke er noe bilde å regne på.
export const regnKortfargeStep = createStep(
  "regn-kortfarge",
  async (toppbilde: { url: string; fokus: string | null } | null, { container }) => {
    if (!toppbilde) {
      return new StepResponse(null)
    }
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
    return new StepResponse(await hentKortfarge(toppbilde.url, toppbilde.fokus, (melding) => logger.warn(melding)))
  }
)

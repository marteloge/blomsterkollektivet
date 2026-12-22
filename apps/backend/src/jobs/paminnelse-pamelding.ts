import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { sendPaminnelserWorkflow } from "../workflows/pamelding/paminnelser"

// Påminnelsen dagen før en hendelse hun har meldt seg på, fra kl. 10 norsk tid. Går hver time. Klokkeslettet og at
// hver får den bare én gang, avgjøres i src/workflows/pamelding/paminnelser.ts.
export default async function paminnelsePamelding(container: MedusaContainer) {
  const { result } = await sendPaminnelserWorkflow(container).run({ input: {} })
  if (result.sendt) {
    container.resolve(ContainerRegistrationKeys.LOGGER).info(`Sendte ${result.sendt} påminnelser om påmelding`)
  }
}

export const config = {
  name: "paminnelse-pamelding",
  schedule: "5 * * * *",
}

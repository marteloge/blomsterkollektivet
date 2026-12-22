import type { MedusaContainer } from "@medusajs/framework/types"
import { apneDroppPaTidWorkflow } from "../workflows/folging/jobber"

// Åpner dropp når apner_at er passert, og sender dropp.apnet, som når bonden åpner selv.
export default async function apneDropp(container: MedusaContainer) {
  await apneDroppPaTidWorkflow(container).run()
}

export const config = { name: "apne-dropp", schedule: "*/5 * * * *" }

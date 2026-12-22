import type { MedusaContainer } from "@medusajs/framework/types"
import { ryddSamtalerWorkflow } from "../workflows/samtale/rydd"

// SLETTER SAMTALENE hver natt, 13 måneder etter siste melding (src/workflows/samtale/rydd.ts).
export default async function ryddSamtaler(container: MedusaContainer) {
  await ryddSamtalerWorkflow(container).run()
}

export const config = { name: "rydd-samtaler", schedule: "41 3 * * *" }

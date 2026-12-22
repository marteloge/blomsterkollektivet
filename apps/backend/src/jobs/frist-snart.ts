import type { MedusaContainer } from "@medusajs/framework/types"
import { meldFristSnartWorkflow } from "../workflows/folging/jobber"

// Sender dropp.frist_snart for åpne dropp med frist innen tre dager, én gang per dropp.
export default async function fristSnart(container: MedusaContainer) {
  await meldFristSnartWorkflow(container).run()
}

export const config = { name: "frist-snart", schedule: "*/15 * * * *" }

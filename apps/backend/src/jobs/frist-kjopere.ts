import type { MedusaContainer } from "@medusajs/framework/types"
import { meldFristTilKjopereWorkflow } from "../workflows/ordre/kjopervarsel"

// Sender dropp.frist_kjopere for åpne dropp med frist innen tre dager, én gang per dropp. De som har bestilt, får
// e-post om at de kan legge til uten ny frakt (src/subscribers/frist-kjopere.ts).
export default async function fristKjopere(container: MedusaContainer) {
  await meldFristTilKjopereWorkflow(container).run()
}

export const config = { name: "frist-kjopere", schedule: "*/15 * * * *" }

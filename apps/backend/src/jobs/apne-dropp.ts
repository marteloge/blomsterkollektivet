import type { MedusaContainer } from "@medusajs/framework/types"
import { ryddPlanlagteBrettWorkflow, sendPlanlagteBrettWorkflow } from "../workflows/brett/planlagt-brett"
import { apneDroppPaTidWorkflow } from "../workflows/folging/jobber"

// Åpner dropp når apner_at er passert, og sender dropp.apnet, som når bonden åpner selv. Lytteren på dropp.apnet
// sender e-postene om planlagte brett. Her sendes i tillegg det den ikke fikk sendt (meldingskøen er bare i minnet
// lokalt, og en e-post kan feile). Brettene i dropp som ikke lenger kan bestilles, slettes.
export default async function apneDropp(container: MedusaContainer) {
  await apneDroppPaTidWorkflow(container).run()
  await sendPlanlagteBrettWorkflow(container).run({ input: {} })
  await ryddPlanlagteBrettWorkflow(container).run()
}

export const config = { name: "apne-dropp", schedule: "*/5 * * * *" }

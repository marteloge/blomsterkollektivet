import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesSoknadForBonde } from "../../../../../../lib/droppsoknad"
import { trekkDroppsoknadWorkflow } from "../../../../../../workflows/dropp/droppsoknad"

// POST /store/bonde/droppsoknader/:id/trekk
// Bonden tar utkastet tilbake for å endre mer.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await trekkDroppsoknadWorkflow(req.scope).run({ input: { id: req.params.id, bonde_id: bonde.id } })
  res.json({ soknad: await lesSoknadForBonde(req.scope, req.params.id, bonde.id) })
}

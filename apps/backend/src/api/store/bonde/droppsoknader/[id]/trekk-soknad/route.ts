import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesSoknadForBonde } from "../../../../../../lib/droppsoknad"
import { trekkSoknadWorkflow } from "../../../../../../workflows/dropp/droppsoknad"

// POST /store/bonde/droppsoknader/:id/trekk-soknad
// Bonden trekker søknaden mens den venter på svar, eller mens hun er bedt om å rette den.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await trekkSoknadWorkflow(req.scope).run({ input: { id: req.params.id, bonde_id: bonde.id } })
  res.json({ soknad: await lesSoknadForBonde(req.scope, req.params.id, bonde.id) })
}

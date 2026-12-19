import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesSoknadForBonde } from "../../../../../../lib/droppsoknad"
import { sendTilGodkjenningWorkflow } from "../../../../../../workflows/dropp/droppsoknad"

// POST /store/bonde/droppsoknader/:id/send
// Bonden er ferdig. Utkastet kontrolleres og låses til administrator har sett på det.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await sendTilGodkjenningWorkflow(req.scope).run({ input: { id: req.params.id, bonde_id: bonde.id } })
  res.json({ soknad: await lesSoknadForBonde(req.scope, req.params.id, bonde.id) })
}

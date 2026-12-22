import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesFordelingsrapportWorkflow } from "../../../../../../workflows/dropp/fordeling"

// GET /store/bonde/dropp/:handle/rapport
// Salget i droppet per sort, delt mellom hovedbonden og medbøndene etter nøkkelen, og summen per bonde. Hovedbonden og
// medbøndene kan lese den. For alle andre finnes ikke droppet.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await lesFordelingsrapportWorkflow(req.scope).run({
    input: { handle: req.params.handle, bonde_id: bonde.id },
  })
  res.json({ rapport: result })
}

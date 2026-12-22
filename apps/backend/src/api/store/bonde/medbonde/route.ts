import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lesMedbondeDroppWorkflow } from "../../../../workflows/dropp/fordeling"

// GET /store/bonde/medbonde
// Droppene til andre bønder der den innloggede bonden er medbonde, med hovedbonden. Hun kan lese rapporten for dem.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await lesMedbondeDroppWorkflow(req.scope).run({ input: { bonde_id: bonde.id } })
  res.json({ dropp: result })
}

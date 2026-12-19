import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesBondeForKunde } from "../../../../lib/bonde"

// GET /store/bonde/meg
// Bonden den innloggede kontoen hører til, med droppene hennes. Null hvis kontoen ikke hører til noen bonde.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.json({ bonde: await lesBondeForKunde(req.scope, req.auth_context.actor_id) })
}

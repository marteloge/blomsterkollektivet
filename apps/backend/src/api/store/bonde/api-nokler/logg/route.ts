import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../lib/bonde"
import { grense, lesLogg } from "../../../../../lib/bondeapi"

// GET /store/bonde/api-nokler/logg?etter=&limit=
// Endringsloggen for Bakrommet: alt som er gjort med nøklene, og nøklene hun har laget og trukket tilbake.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const etter = typeof req.query.etter === "string" ? req.query.etter : undefined
  res.json(await lesLogg(req.scope, bonde.id, { etter, limit: grense(req) }))
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesMinSide } from "../../../../lib/bonde"

// GET /store/bonde/side
// Alt redigeringen av bondens side trenger: siden slik den er lagret, utkastet, hendelsene, bildene, sortene og
// profilen. Bare for godkjente bønder.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

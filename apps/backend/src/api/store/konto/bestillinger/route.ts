import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesKundeordre } from "../../../../lib/ordre"

// GET /store/konto/bestillinger
// Bestillingene den innloggede kunden har gjort i dropp, nyeste først, med status og sporing. Én bestilling leses
// med /store/bestilling/:id, som kontoen ser uten nøkkel.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.json({ bestillinger: await lesKundeordre(req.scope, req.auth_context.actor_id) })
}

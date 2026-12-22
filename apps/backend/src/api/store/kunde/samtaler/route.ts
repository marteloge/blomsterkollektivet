import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesSamtalerForKunde } from "../../../../lib/samtale"

// GET /store/kunde/samtaler
// «Meldinger» på Min side: samtalene som ble laget mens kunden var innlogget. Raden har bondens navn.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.json(await lesSamtalerForKunde(req.scope, req.auth_context.actor_id))
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lesOversikt } from "../../../../lib/oversikt"

// GET /store/bonde/oversikt
// Bondens startside i admin: det hun bør gjøre nå, salget, droppene som er ute, hendelsene og henvendelsene.
// Ingen personopplysninger om kundene (lib/oversikt.ts).
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json(await lesOversikt(req.scope, bonde.id, req.locale))
}

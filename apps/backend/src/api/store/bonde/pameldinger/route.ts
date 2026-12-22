import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lesPameldingerForBonde } from "../../../../lib/pamelding"

// GET /store/bonde/pameldinger
// Bondens hendelser med påmelding, gang for gang, med hvem som har meldt seg på. Påmelding er med på alle nivåer.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ hendelser: await lesPameldingerForBonde(req.scope, bonde.id) })
}

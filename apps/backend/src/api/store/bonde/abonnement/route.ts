import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lesNiva } from "../../../../lib/niva"

// GET /store/bonde/abonnement
// Nivået bonden har nå (Gratis når prøvetiden eller året er gått ut), prøvetiden, om hun kan prøve Pro, andelene
// kollektivet tar, og hva hvert nivå gir.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ abonnement: await lesNiva(req.scope, bonde.id) })
}

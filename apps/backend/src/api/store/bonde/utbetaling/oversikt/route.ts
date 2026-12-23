import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../lib/bonde"
import { lagOversiktslenkeWorkflow } from "../../../../../workflows/betaling/konto"

// POST /store/bonde/utbetaling/oversikt
// «Åpne Stripe-oversikten»: en lenke som logger bonden inn i Stripes oversikt for sin egen konto (login_links).
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await lagOversiktslenkeWorkflow(req.scope).run({ input: { bonde_id: bonde.id } })
  res.json(result)
}

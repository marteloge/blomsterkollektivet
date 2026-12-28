import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { markerHentetWorkflow } from "../../../../../../workflows/ordre/ordre"

// POST /store/bonde/ordre/:id/hentet
// Kunden har hentet en bestilling som var klar til henting. Hovedbonden eller bonden på hentestedet. Kan ikke angres.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await markerHentetWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, kilde: "bakrommet", nokkel_id: null, order_id: req.params.id },
  })
  res.json(result)
}

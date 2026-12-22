import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { markerPakketWorkflow } from "../../../../../../workflows/ordre/ordre"

// POST /store/bonde/ordre/:id/pakket
// Merker en betalt bestilling i bondens dropp som pakket. Kunden får ingen e-post.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await markerPakketWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, kilde: "bakrommet", nokkel_id: null, order_id: req.params.id },
  })
  res.json(result)
}

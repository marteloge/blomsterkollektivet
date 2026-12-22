import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { sendPakkedeWorkflow } from "../../../../../../workflows/ordre/ordre"

// POST /store/bonde/dropp/:handle/sendt
// Merker alle pakkede bestillinger i droppet som sendt. Hver kunde får e-post. Svarer med hvor mange.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await sendPakkedeWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, kilde: "bakrommet", nokkel_id: null, dropp: req.params.handle },
  })
  res.json(result)
}

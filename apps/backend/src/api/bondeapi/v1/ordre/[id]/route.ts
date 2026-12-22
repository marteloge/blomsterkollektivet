import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krev } from "../../../../../lib/bondeapi"
import { lesOrdreWorkflow } from "../../../../../workflows/ordre/ordre"

// GET /bondeapi/v1/ordre/:id   (ordre:les)
// Én bestilling i et av bondens dropp. Lesingen logges.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "ordre:les")
  const { result } = await lesOrdreWorkflow(req.scope).run({ input: { bonde_id, kilde, nokkel_id, order_id: req.params.id } })
  res.json(result)
}

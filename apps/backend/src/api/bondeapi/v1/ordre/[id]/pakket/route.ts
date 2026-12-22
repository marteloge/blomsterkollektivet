import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krev } from "../../../../../../lib/bondeapi"
import { markerPakketWorkflow } from "../../../../../../workflows/ordre/ordre"

// POST /bondeapi/v1/ordre/:id/pakket   (ordre:oppdater)
// Status «pakket». Kunden får ingen e-post.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "ordre:oppdater")
  const { result } = await markerPakketWorkflow(req.scope).run({ input: { bonde_id, kilde, nokkel_id, order_id: req.params.id } })
  res.json(result)
}

import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krev } from "../../../../../../lib/bondeapi"
import { sendPakkedeWorkflow } from "../../../../../../workflows/ordre/ordre"

// POST /bondeapi/v1/dropp/:id/sendt   (ordre:oppdater)
// Alle pakkede bestillinger i droppet merkes som sendt, og hver kunde får e-post. Svarer med hvor mange.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "ordre:oppdater")
  const { result } = await sendPakkedeWorkflow(req.scope).run({ input: { bonde_id, kilde, nokkel_id, dropp: req.params.id } })
  res.json(result)
}

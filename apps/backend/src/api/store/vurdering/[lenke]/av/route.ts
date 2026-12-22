import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { avmeldVurderingsepostWorkflow } from "../../../../../workflows/vurdering/avmeld"

// POST /store/vurdering/:lenke/av
// Meld av e-postene som ber om en vurdering. Gjelder e-postadressen på kjøpet, for alle kjøp.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await avmeldVurderingsepostWorkflow(req.scope).run({ input: { lenke: req.params.lenke } })
  res.json(result)
}

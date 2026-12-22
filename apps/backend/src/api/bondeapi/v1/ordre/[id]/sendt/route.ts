import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krev } from "../../../../../../lib/bondeapi"
import { markerSendtWorkflow, sendtSkjema } from "../../../../../../workflows/ordre/ordre"

// POST /bondeapi/v1/ordre/:id/sendt   { sporingsnummer? }   (ordre:oppdater)
// Status «sendt», og bestillingen pakkes først om den ikke er pakket. Kunden får e-posten «Pakken er sendt».
export async function POST(req: MedusaRequest<z.infer<typeof sendtSkjema>>, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "ordre:oppdater")
  const { result } = await markerSendtWorkflow(req.scope).run({
    input: { bonde_id, kilde, nokkel_id, order_id: req.params.id, sporingsnummer: req.validatedBody.sporingsnummer ?? null },
  })
  res.json(result)
}

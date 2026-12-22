import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { markerSendtWorkflow, sendtSkjema } from "../../../../../../workflows/ordre/ordre"

// POST /store/bonde/ordre/:id/sendt   { sporingsnummer? }
// Merker en bestilling som sendt, og pakker den først om den ikke er pakket. Kunden får e-posten «Pakken er sendt».
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof sendtSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await markerSendtWorkflow(req.scope).run({
    input: {
      bonde_id: bonde.id,
      kilde: "bakrommet",
      nokkel_id: null,
      order_id: req.params.id,
      sporingsnummer: req.validatedBody.sporingsnummer ?? null,
    },
  })
  res.json(result)
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { betalTilbakeWorkflow, refusjonSkjema } from "../../../../../../workflows/ordre/refusjon"

// POST /store/bonde/ordre/:id/refusjon   { belop?: kroner, nokkel }
// Betaler tilbake en kortbetalt bestilling i bondens dropp, hel (uten beløp) eller delvis. Pengene trekkes fra
// saldoen hennes hos Stripe, og kunden får e-post. Svarer { nummer, belop, refundert, igjen } i kroner.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof refusjonSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await betalTilbakeWorkflow(req.scope).run({
    input: {
      bonde_id: bonde.id,
      kilde: "bakrommet",
      nokkel_id: null,
      order_id: req.params.id,
      belop: req.validatedBody.belop ?? null,
      nokkel: req.validatedBody.nokkel,
    },
  })
  res.json(result)
}

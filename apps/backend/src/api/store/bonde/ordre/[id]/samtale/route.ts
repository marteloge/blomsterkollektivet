import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { startSamtaleWorkflow } from "../../../../../../workflows/samtale/start"

// POST /store/bonde/ordre/:id/samtale
// Finner eller lager samtalen om en bestilling i bondens dropp («Skriv til kunden» på pakkelisten). Svaret er id-en.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await startSamtaleWorkflow(req.scope).run({
    input: { type: "ordre", kontekst_id: req.params.id, tilgang: { bonde_id: bonde.id } },
  })
  res.json({ id: result.id })
}

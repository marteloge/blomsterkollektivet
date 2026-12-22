import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../lib/bonde"
import { vurderingerLestWorkflow } from "../../../../../workflows/vurdering/lest"

// POST /store/bonde/vurderinger/lest
// Bonden har åpnet innboksen. Tilbakemeldingene er ikke «Nye» lenger neste gang.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await vurderingerLestWorkflow(req.scope).run({ input: { bonde_id: bonde.id } })
  res.json(result)
}

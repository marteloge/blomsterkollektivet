import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesTilkoblinger } from "../../../../../../lib/oauth"
import { trekkTilbakeOauthTilkoblingWorkflow } from "../../../../../../workflows/oauth/tilkobling"

// POST /store/bonde/tilkoblinger/:id/trekk-tilbake
// KI-tjenesten mister tilgangen fra neste kall. Virker også uten Premium.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await trekkTilbakeOauthTilkoblingWorkflow(req.scope).run({ input: { bonde_id: bonde.id, id: req.params.id } })
  res.json({ tilkoblinger: await lesTilkoblinger(req.scope, bonde.id) })
}

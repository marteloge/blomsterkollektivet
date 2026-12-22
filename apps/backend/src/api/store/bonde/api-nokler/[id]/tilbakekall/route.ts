import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesNokler } from "../../../../../../lib/bondeapi"
import { trekkTilbakeApiNokkelWorkflow } from "../../../../../../workflows/bondeapi/nokler"

// POST /store/bonde/api-nokler/:id/tilbakekall
// Trekker nøkkelen tilbake. Den virker ikke fra neste kall. Virker også uten Premium.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await trekkTilbakeApiNokkelWorkflow(req.scope).run({ input: { bonde_id: bonde.id, id: req.params.id } })
  res.json({ nokler: await lesNokler(req.scope, bonde.id) })
}

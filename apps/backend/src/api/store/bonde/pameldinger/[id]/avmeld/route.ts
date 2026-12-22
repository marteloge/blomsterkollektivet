import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesPameldingerForBonde } from "../../../../../../lib/pamelding"
import { avmeldWorkflow } from "../../../../../../workflows/pamelding/avmeld"

// POST /store/bonde/pameldinger/:id/avmeld
// Bonden melder av én påmelding hos seg. Deltakeren får en e-post. Svaret er hele listen på nytt.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await avmeldWorkflow(req.scope).run({ input: { hvem: { id: req.params.id, bonde_id: bonde.id }, av: "bonde" } })
  res.json({ hendelser: await lesPameldingerForBonde(req.scope, bonde.id) })
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../lib/bonde"
import { lesNiva } from "../../../../../lib/niva"
import { provProWorkflow } from "../../../../../workflows/abonnement/abonnement"

// POST /store/bonde/abonnement/prov-pro
// «Prøv Pro gratis ut sesongen»: Pro til 31. oktober. Bare én gang, og bare for den som er på Gratis.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await provProWorkflow(req.scope).run({ input: { bonde_id: bonde.id } })
  res.json({ abonnement: await lesNiva(req.scope, bonde.id) })
}

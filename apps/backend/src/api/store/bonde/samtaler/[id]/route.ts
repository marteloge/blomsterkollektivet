import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../lib/bonde"
import { finnForBonde, lesSamtale } from "../../../../../lib/samtale"
import { markerSamtaleLestWorkflow } from "../../../../../workflows/samtale/status"

// GET /store/bonde/samtaler/:id
// Én samtale med konteksten og meldingene. Markerer den som lest for bonden. Andre bønders samtaler gir 404.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const s = await finnForBonde(req.scope, bonde.id, req.params.id)
  await markerSamtaleLestWorkflow(req.scope).run({ input: { samtale: s, hvem: "bonde" } })
  res.json(await lesSamtale(req.scope, { ...s, ulest_bonde: 0 }, "bonde", { locale: req.locale }))
}

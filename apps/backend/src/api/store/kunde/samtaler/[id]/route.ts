import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { finnForKunde, lesSamtale } from "../../../../../lib/samtale"
import { markerSamtaleLestWorkflow } from "../../../../../workflows/samtale/status"

// GET /store/kunde/samtaler/:id
// Én samtale på Min side. Bare kundens egne, ellers 404. Markerer den som lest for kunden.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const s = await finnForKunde(req.scope, req.auth_context.actor_id, req.params.id)
  await markerSamtaleLestWorkflow(req.scope).run({ input: { samtale: s, hvem: "kunde" } })
  res.json(await lesSamtale(req.scope, { ...s, ulest_kunde: 0 }, "kunde", { locale: req.locale }))
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { svarForesporselWorkflow } from "../../../../../../workflows/samtale/foresporsel"

// POST /store/bonde/foresporsler/:id/godta   (:id er mottakeren)
// Bonden godtar forespørselen (mottakerstatusen blir «svart»). Samtalen får en linje, og svaret er samtalens id.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { result } = await svarForesporselWorkflow(req.scope).run({
    input: { mottaker_id: req.params.id, kunde_id: req.auth_context.actor_id, svar: "godta" },
  })
  res.json(result)
}

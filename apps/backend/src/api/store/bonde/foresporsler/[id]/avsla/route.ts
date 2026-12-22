import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { svarForesporselWorkflow } from "../../../../../../workflows/samtale/foresporsel"

// POST /store/bonde/foresporsler/:id/avsla   (:id er mottakeren)
// Bonden avslår forespørselen. Kunden får beskjed på e-post, som før. Samtalen får en linje, og svaret er samtalens id.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { result } = await svarForesporselWorkflow(req.scope).run({
    input: { mottaker_id: req.params.id, kunde_id: req.auth_context.actor_id, svar: "avsla" },
  })
  res.json(result)
}

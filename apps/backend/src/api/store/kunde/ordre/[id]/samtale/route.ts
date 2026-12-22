import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { startSamtaleWorkflow } from "../../../../../../workflows/samtale/start"

// POST /store/kunde/ordre/:id/samtale
// «Skriv til bonden» fra en bestilling på Min side. Ordren må være lagt inn av kontoen. Finner eller lager samtalen.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { result } = await startSamtaleWorkflow(req.scope).run({
    input: { type: "ordre", kontekst_id: req.params.id, tilgang: { customer_id: req.auth_context.actor_id } },
  })
  res.json(result)
}

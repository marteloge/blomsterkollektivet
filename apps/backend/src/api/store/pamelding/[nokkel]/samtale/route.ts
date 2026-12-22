import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { startSamtaleWorkflow } from "../../../../../workflows/samtale/start"

// POST /store/pamelding/:nokkel/samtale
// «Skriv til bonden» fra påmeldingen. Påmeldingslenken er beviset. Finner eller lager samtalen, og svaret er nøkkelen.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await startSamtaleWorkflow(req.scope).run({
    input: { type: "pamelding", kontekst_id: req.params.nokkel, tilgang: { pamelding_nokkel: req.params.nokkel } },
  })
  res.json({ nokkel: result.nokkel })
}

import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesMeldtSamtale } from "../../../../lib/samtale"

// GET /admin/samtaler/:id
// Den innmeldte samtalen med meldingene. En samtale som ikke er meldt inn, gir 404.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ samtale: await lesMeldtSamtale(req.scope, req.params.id) })
}

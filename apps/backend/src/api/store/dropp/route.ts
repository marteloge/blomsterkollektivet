import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesDroppliste } from "../../../lib/dropp"

// GET /store/dropp
// Droppene som er annonsert eller åpne, med bonden og blomsterhodene. Det som haster mest, står først.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ dropp: await lesDroppliste(req.scope, {}, req.locale) })
}

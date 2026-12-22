import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesMeldte } from "../../../lib/vurdering"

// GET /admin/vurderinger?alle=1
// Omtalene bøndene har meldt til oss. Uten alle: bare de som venter på oss.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ meldinger: await lesMeldte(req.scope, req.query.alle === "1") })
}

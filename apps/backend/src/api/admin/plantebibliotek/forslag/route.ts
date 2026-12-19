import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesForslagForAdmin } from "../../../../lib/sortforslag"

// GET /admin/plantebibliotek/forslag
// Sortene bøndene har foreslått, med fakta og bilder. De som ikke er behandlet, står først.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ forslag: await lesForslagForAdmin(req.scope) })
}

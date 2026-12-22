import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesOnskerForAdmin } from "../../../lib/bonde"

// GET /admin/onsker
// Hvor mange bønder som vil ha hver funksjon som kommer, og hvem. Flest først.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ onsker: await lesOnskerForAdmin(req.scope) })
}

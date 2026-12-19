import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesBonderForAdmin } from "../../../lib/bonde"

// GET /admin/bonder
// Alle bøndene med status, dropp og hvem som har tilgang. Søknadene står først.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ bonder: await lesBonderForAdmin(req.scope) })
}

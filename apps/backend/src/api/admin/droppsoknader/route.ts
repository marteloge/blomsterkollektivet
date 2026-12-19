import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesSoknaderForAdmin } from "../../../lib/droppsoknad"

// GET /admin/droppsoknader
// Alle søknadene om dropp, med utkastene. De som venter på administrator, står først.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ soknader: await lesSoknaderForAdmin(req.scope) })
}

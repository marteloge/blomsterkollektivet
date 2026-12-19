import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesSlekterForAdmin } from "../../../../lib/plantebibliotek"

// GET /admin/plantebibliotek/slekter
// Slektene med artene under, også de som ikke er synlige i butikken ennå.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ slekter: await lesSlekterForAdmin(req.scope) })
}

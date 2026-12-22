import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesArterForAdmin } from "../../../../lib/plantebibliotek-admin"

// GET /admin/plantebibliotek/arter
// De godkjente artene med seriene og de godkjente sortene, og oversettelsene til svensk, dansk og engelsk.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ arter: await lesArterForAdmin(req.scope) })
}

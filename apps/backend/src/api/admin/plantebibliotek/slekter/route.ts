import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesSlekterForAdmin } from "../../../../lib/plantebibliotek"
import { lesOversettelser } from "../../../../workflows/plantebibliotek/oversettelse"

// GET /admin/plantebibliotek/slekter
// Slektene med artene under, også de som ikke er synlige i butikken ennå, og oversettelsene av navn og omtale.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const slekter = await lesSlekterForAdmin(req.scope)
  const oversettelser = await lesOversettelser(req.scope, slekter.map((slekt) => slekt.id))
  res.json({ slekter: slekter.map((slekt) => ({ ...slekt, oversettelser: oversettelser[slekt.id] ?? {} })) })
}

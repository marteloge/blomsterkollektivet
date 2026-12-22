import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesMeldteSamtaler } from "../../../lib/samtale"

// GET /admin/samtaler
// Bare samtalene bonden eller kunden har meldt inn, med grunnen. Andre samtaler ser ikke Marte.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ samtaler: await lesMeldteSamtaler(req.scope) })
}

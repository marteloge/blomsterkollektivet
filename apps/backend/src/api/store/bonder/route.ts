import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesOffentligeBonder } from "../../../lib/bonde"

// GET /store/bonder
// De godkjente bøndene, sortert på merke. Bare det som står på profilen.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ bonder: await lesOffentligeBonder(req.scope) })
}

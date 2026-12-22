import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesDyrkere } from "../../../../lib/dyrkere"

// GET /store/plantebibliotek/dyrkere
// Sortene til «Hvem dyrker favoritten din?» på forsiden: høyst 40, de med blomsterhode først, hver med de godkjente
// bøndene som har den på siden sin eller selger den i et dropp som er planlagt, kommer eller er åpent.
// Navnene kommer på språket i x-medusa-locale der de er oversatt.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ sorter: await lesDyrkere(req.scope, req.locale) })
}

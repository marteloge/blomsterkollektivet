import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesSlekter } from "../../../../lib/plantebibliotek"

// GET /store/plantebibliotek/slekter
// Slektene som har noe å vise, alfabetisk, med antall sorter og adressene til sortene under.
// Forsiden av biblioteket lenker til dem, og sidekartet lages av dette svaret.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ slekter: await lesSlekter(req.scope, req.locale) })
}

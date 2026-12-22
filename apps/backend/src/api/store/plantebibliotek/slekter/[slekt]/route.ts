import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesSlekt } from "../../../../../lib/plantebibliotek"
import { feil } from "../../../../../lib/tekster"

// GET /store/plantebibliotek/slekter/:slekt
// Siden for en slekt, /blomst/skabiosa: artene med fakta og dyrkeråd, alle de godkjente sortene, og droppene
// som selger noe fra slekten.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const slekt = await lesSlekt(req.scope, req.params.slekt, req.locale)
  if (!slekt) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeSlekten", { slekt: req.params.slekt })
  }
  res.json({ slekt })
}

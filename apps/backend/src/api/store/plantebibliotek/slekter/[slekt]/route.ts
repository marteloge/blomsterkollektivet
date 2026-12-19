import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesSlekt } from "../../../../../lib/plantebibliotek"

// GET /store/plantebibliotek/slekter/:slekt
// Siden for en slekt, /blomst/skabiosa: artene med fakta og dyrkeråd, alle de godkjente sortene, og droppene
// som selger noe fra slekten.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const slekt = await lesSlekt(req.scope, req.params.slekt)
  if (!slekt) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Fant ikke slekten ${req.params.slekt}`)
  }
  res.json({ slekt })
}

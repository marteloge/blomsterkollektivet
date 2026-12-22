import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesSortoppslag } from "../../../../../../lib/plantebibliotek"
import { feil } from "../../../../../../lib/tekster"

// GET /store/plantebibliotek/slekter/:slekt/:sort
// Oppslaget for en sort, funnet med adressen den har i butikken og i QR-koden: /blomst/skabiosa/banana-scoop.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { slekt, sort: handle } = req.params
  const sort = await lesSortoppslag(req.scope, { slekt, sort: handle }, req.locale)
  if (!sort) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeSorten", { sort: `${slekt}/${handle}` })
  }
  res.json({ sort })
}

import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesSortoppslag } from "../../../../../../lib/plantebibliotek"
import { feil } from "../../../../../../lib/tekster"

// GET /store/plantebibliotek/arter/:art/:sort
// Oppslaget for en sort, funnet med nøkkelen søknader og utkast bruker: art og sort,
// «scabiosa-atropurpurea/banana-scoop». Sidene i butikken bruker adressen med slekten (../slekter/:slekt/:sort).
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { art, sort: handle } = req.params
  const sort = await lesSortoppslag(req.scope, { art, sort: handle }, req.locale)
  if (!sort) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeSorten", { sort: `${art}/${handle}` })
  }
  res.json({ sort })
}

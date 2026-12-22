import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { feil } from "../../../../../lib/tekster"
import { KART_MODULE } from "../../../../../modules/kart"
import type KartService from "../../../../../modules/kart/service"

// GET /store/postnummer/:land/:postnummer
// Punktet for et postnummer i Norge, Sverige eller Danmark, til «Nær meg» på /bonde. 404 når det ikke finnes.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const kart: KartService = req.scope.resolve(KART_MODULE)
  const punkt = await kart.finnPostnummer(req.params.land, req.params.postnummer)
  if (!punkt) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kart.ukjentPostnummer")
  }
  res.json({ postnummer: punkt })
}

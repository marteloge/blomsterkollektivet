import { MedusaStoreRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesDropp } from "../../../../lib/dropp"
import { feil } from "../../../../lib/tekster"

// GET /store/dropp/:handle?kode=
// Droppet med bonden, sortene, pakkene, prisene og hvor mye som er igjen. kode er rabattkoden fra bondens lenke.
export async function GET(req: MedusaStoreRequest, res: MedusaResponse) {
  const salgskanal_id = req.publishable_key_context.sales_channel_ids[0]
  const kode = typeof req.query.kode === "string" ? req.query.kode.slice(0, 40) : undefined
  const dropp = await lesDropp(req.scope, req.params.handle, salgskanal_id, kode, req.locale)
  if (!dropp) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppetMedAdresse", { handle: req.params.handle })
  }
  res.json({ dropp })
}

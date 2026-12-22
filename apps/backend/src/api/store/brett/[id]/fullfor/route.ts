import { AuthContext, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesOrdre } from "../../../../../lib/kassevisning"
import { feil } from "../../../../../lib/tekster"
import { fullforBrettWorkflow } from "../../../../../workflows/kasse/fullfor-brett"

// POST /store/brett/:id/fullfor   { vilkar: true }
// Siste trinn: brettet blir en ordre. Kalles det to ganger, er svaret den samme ordren.
// Svaret har nøkkelen til kvitteringen (/store/bestilling/:id?nokkel=).
export async function POST(req: MedusaRequest & { auth_context?: AuthContext }, res: MedusaResponse) {
  const { result } = await fullforBrettWorkflow(req.scope).run({
    input: { cart_id: req.params.id, kunde_id: req.auth_context?.actor_id || undefined },
  })
  const ordre = await lesOrdre(req.scope, result.order_id)
  if (!ordre) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  res.json({ ordre: { id: ordre.id, nokkel: ordre.nokkel } })
}

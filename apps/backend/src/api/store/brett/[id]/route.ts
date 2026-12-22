import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesBrettgrunnlag, tilBrett } from "../../../../lib/brett"
import { feil } from "../../../../lib/tekster"

// GET /store/brett/:id
// Brettet med linjene, rabatten og summen. Et brett som er kjøpt, finnes ikke lenger her.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const g = await lesBrettgrunnlag(req.scope, req.params.id)
  if (!g || g.ferdig) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  res.json({ brett: tilBrett(g) })
}

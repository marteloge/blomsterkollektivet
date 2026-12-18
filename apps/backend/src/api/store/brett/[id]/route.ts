import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesBrettgrunnlag, tilBrett } from "../../../../lib/brett"

// GET /store/brett/:id
// Brettet med linjene, rabatten og summen. Et brett som er kjøpt, finnes ikke lenger her.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const g = await lesBrettgrunnlag(req.scope, req.params.id)
  if (!g || g.ferdig) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke brettet")
  }
  res.json({ brett: tilBrett(g) })
}

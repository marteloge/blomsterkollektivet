import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krev } from "../../../../../../lib/bondeapi"
import { pakkelisteCsv } from "../../../../../../lib/ordre"
import { lesDroppordreWorkflow } from "../../../../../../workflows/ordre/ordre"

// GET /bondeapi/v1/dropp/:id/pakkeliste?format=csv   (ordre:les)
// Plukklisten (hver sort med antall totalt og igjen å pakke) og pakkelisten (hver bestilling med adressen, sortert på
// postnummer). Lesingen logges.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "ordre:les")
  const { result } = await lesDroppordreWorkflow(req.scope).run({
    input: { bonde_id, kilde, nokkel_id, dropp: req.params.id, hva: "pakkeliste" },
  })
  const p = result.pakkeliste!
  if (req.query.format === "csv") {
    res.setHeader("Content-Type", "text/csv; charset=utf-8")
    res.setHeader("Content-Disposition", `attachment; filename="pakkeliste-${p.dropp.handle}.csv"`)
    return res.send(pakkelisteCsv(p))
  }
  res.json(p)
}

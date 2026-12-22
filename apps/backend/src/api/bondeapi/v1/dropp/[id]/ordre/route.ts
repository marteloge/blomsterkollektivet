import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { blaI, krev } from "../../../../../../lib/bondeapi"
import { ordreCsv } from "../../../../../../lib/ordre"
import { lesDroppordreWorkflow } from "../../../../../../workflows/ordre/ordre"

// GET /bondeapi/v1/dropp/:id/ordre?etter=&limit=&format=csv   (ordre:les)
// Bestillingene i droppet, nyeste først, fra de siste 13 månedene. Uten kundens e-post. Lesingen logges.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "ordre:les")
  const { result } = await lesDroppordreWorkflow(req.scope).run({
    input: { bonde_id, kilde, nokkel_id, dropp: req.params.id, hva: "ordre" },
  })
  const d = result.ordre!
  if (req.query.format === "csv") {
    res.setHeader("Content-Type", "text/csv; charset=utf-8")
    res.setHeader("Content-Disposition", `attachment; filename="bestillinger-${d.dropp.handle}.csv"`)
    return res.send(ordreCsv(d.ordre))
  }
  const side = blaI(req, d.ordre, (o) => o.id)
  res.json({ dropp: d.dropp, ordre: side.data, neste: side.neste })
}

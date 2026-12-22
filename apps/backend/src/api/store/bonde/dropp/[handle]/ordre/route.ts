import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { ordreCsv } from "../../../../../../lib/ordre"
import { lesDroppordreWorkflow } from "../../../../../../workflows/ordre/ordre"

// GET /store/bonde/dropp/:handle/ordre[?format=csv]
// Bestillingene i bondens eget dropp, fra de siste 13 månedene. Lesingen logges (src/workflows/ordre/ordre.ts).
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await lesDroppordreWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, kilde: "bakrommet", nokkel_id: null, dropp: req.params.handle, hva: "ordre" },
  })
  const d = result.ordre!
  if (req.query.format === "csv") {
    res.setHeader("Content-Type", "text/csv; charset=utf-8")
    res.setHeader("Content-Disposition", `attachment; filename="bestillinger-${d.dropp.handle}.csv"`)
    return res.send(ordreCsv(d.ordre))
  }
  res.json(d)
}

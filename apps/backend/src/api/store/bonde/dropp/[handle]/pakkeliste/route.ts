import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { pakkelisteCsv } from "../../../../../../lib/ordre"
import { lesDroppordreWorkflow } from "../../../../../../workflows/ordre/ordre"

// GET /store/bonde/dropp/:handle/pakkeliste[?format=csv]
// Plukklisten (hver sort med antall) og pakkelisten (hver bestilling, sortert på postnummer). Lesingen logges.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await lesDroppordreWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, kilde: "bakrommet", nokkel_id: null, dropp: req.params.handle, hva: "pakkeliste" },
  })
  const p = result.pakkeliste!
  if (req.query.format === "csv") {
    res.setHeader("Content-Type", "text/csv; charset=utf-8")
    res.setHeader("Content-Disposition", `attachment; filename="pakkeliste-${p.dropp.handle}.csv"`)
    return res.send(pakkelisteCsv(p))
  }
  res.json(p)
}

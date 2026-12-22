import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { leggTilFraktPaTilleggWorkflow } from "../../../../../workflows/kasse/tillegg"

// POST /store/brett/:id/tillegg
// Brettet er et tillegg til en bestilling, og kunden går til betalingen: fraktmåten for tillegg, til 0 kr, legges på.
// Butikken kaller ruten rett før betalingen startes. Et brett som ikke er et tillegg, finnes ikke her.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  await leggTilFraktPaTilleggWorkflow(req.scope).run({ input: { cart_id: req.params.id } })
  res.json({ ok: true })
}

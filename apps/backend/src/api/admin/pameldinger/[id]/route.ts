import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { avsluttNyhetsbrevWorkflow } from "../../../../workflows/folging/innstillinger"

// DELETE /admin/pameldinger/:id
// Tar en adresse av nyhetsbrevet. Følgingen avsluttes og et nei lagres, men adressen huskes (docs/folg-og-varsler.md).
// Finnes den ikke, svarer ruten 404.
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await avsluttNyhetsbrevWorkflow(req.scope).run({ input: req.params.id })
  res.json(result)
}

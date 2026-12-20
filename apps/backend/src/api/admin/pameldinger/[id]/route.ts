import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { slettVarselWorkflow } from "../../../../workflows/dropp/meld-pa-varsel"

// DELETE /admin/pameldinger/:id
// Tar en adresse av listen. Finnes den ikke, svarer ruten 404.
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await slettVarselWorkflow(req.scope).run({ input: req.params.id })
  res.json(result)
}

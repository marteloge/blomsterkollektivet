import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { fjernKundeFraBondeWorkflow } from "../../../../../../workflows/bonde/medlemmer"

// DELETE /admin/bonder/:id/medlemmer/:kunde
// Tar bort tilgangen en kundekonto har til bondens sider. Kontoen selv blir stående.
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  await fjernKundeFraBondeWorkflow(req.scope).run({
    input: { bonde_id: req.params.id, kunde_id: req.params.kunde },
  })
  res.json({ ok: true })
}

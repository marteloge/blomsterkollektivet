import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { behandleBondeWorkflow, behandlingSkjema } from "../../../../workflows/bonde/behandle-bonde"

// POST /admin/bonder/:id   { status }
// Godkjenner eller avviser en bonde.
export async function POST(req: MedusaRequest<z.infer<typeof behandlingSkjema>>, res: MedusaResponse) {
  const { result } = await behandleBondeWorkflow(req.scope).run({
    input: { bonde_id: req.params.id, status: req.validatedBody.status },
  })
  res.json({ bonde: { id: result.id, status: result.status } })
}

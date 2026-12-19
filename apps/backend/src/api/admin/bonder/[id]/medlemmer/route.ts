import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { kobleKundeTilBondeWorkflow, medlemSkjema } from "../../../../../workflows/bonde/medlemmer"

// POST /admin/bonder/:id/medlemmer   { epost }
// Gir en kundekonto tilgang til bondens sider. Kontoen må finnes fra før.
export async function POST(req: MedusaRequest<z.infer<typeof medlemSkjema>>, res: MedusaResponse) {
  const { result } = await kobleKundeTilBondeWorkflow(req.scope).run({
    input: { bonde_id: req.params.id, epost: req.validatedBody.epost },
  })
  res.status(201).json({ kunde_id: result })
}

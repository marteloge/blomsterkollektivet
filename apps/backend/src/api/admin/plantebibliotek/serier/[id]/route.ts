import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { rettSerieWorkflow, serierettingSkjema } from "../../../../../workflows/plantebibliotek/serie"

// POST /admin/plantebibliotek/serier/:id   { navn, omtale, foredler }
// Administrator retter en serie. Omtalen er den norske.
export async function POST(req: MedusaRequest<z.infer<typeof serierettingSkjema>>, res: MedusaResponse) {
  const { result: id } = await rettSerieWorkflow(req.scope).run({ input: { ...req.validatedBody, id: req.params.id } })
  res.json({ id })
}

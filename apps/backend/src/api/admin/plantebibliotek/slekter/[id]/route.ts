import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesSlekterForAdmin } from "../../../../../lib/plantebibliotek"
import { rettSlektWorkflow, slektrettingSkjema } from "../../../../../workflows/plantebibliotek/slekt"

// POST /admin/plantebibliotek/slekter/:id   { handle, navn, andre_navn, omtale }
// Administrator retter navnet, adressen, andre navn og omtalen til en slekt.
export async function POST(req: MedusaRequest<z.infer<typeof slektrettingSkjema>>, res: MedusaResponse) {
  await rettSlektWorkflow(req.scope).run({ input: { ...req.validatedBody, id: req.params.id } })
  const slekter = await lesSlekterForAdmin(req.scope)
  res.json({ slekt: slekter.find((slekt) => slekt.id === req.params.id) })
}

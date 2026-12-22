import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import {
  lagreOversettelseWorkflow,
  lesOversettelser,
  oversettelseSkjema,
} from "../../../../workflows/plantebibliotek/oversettelse"

// POST /admin/plantebibliotek/oversettelser   { reference, reference_id, locale_code, tekster: { felt: tekst } }
// Lagrer teksten på svensk, dansk eller engelsk for en slekt, art, serie eller sort. Tom tekst tar bort
// oversettelsen av feltet, og butikken viser den norske. Svarer med alle oversettelsene til den samme.
export async function POST(req: MedusaRequest<z.infer<typeof oversettelseSkjema>>, res: MedusaResponse) {
  await lagreOversettelseWorkflow(req.scope).run({ input: req.validatedBody })
  const oversettelser = await lesOversettelser(req.scope, [req.validatedBody.reference_id])
  res.json({ oversettelser: oversettelser[req.validatedBody.reference_id] ?? {} })
}

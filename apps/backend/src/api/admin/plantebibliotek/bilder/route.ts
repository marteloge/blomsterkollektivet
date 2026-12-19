import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { bildeSkjema, lagreBilde } from "../../../../lib/bilder"

// POST /admin/plantebibliotek/bilder   { filnavn, type, innhold }
// Administrator laster opp et bilde til biblioteket, for eksempel det frilagte blomsterhodet til en foreslått sort.
export async function POST(req: MedusaRequest<z.infer<typeof bildeSkjema>>, res: MedusaResponse) {
  res.status(201).json({ url: await lagreBilde(req.scope, req.validatedBody) })
}

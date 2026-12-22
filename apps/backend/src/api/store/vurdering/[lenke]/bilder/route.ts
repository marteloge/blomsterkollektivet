import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { z } from "@medusajs/framework/zod"
import type { bildeSkjema } from "../../../../../lib/bilder"
import { lastOppVurderingsbildeWorkflow } from "../../../../../workflows/vurdering/last-opp-bilde"

// POST /store/vurdering/:lenke/bilder
// Et bilde til vurderingen, som base64 (samme form som bondens bilder). Svaret er adressen bildet fikk.
export async function POST(req: MedusaRequest<z.infer<typeof bildeSkjema>>, res: MedusaResponse) {
  const { result } = await lastOppVurderingsbildeWorkflow(req.scope).run({
    input: { lenke: req.params.lenke, bilde: req.validatedBody },
  })
  res.json(result)
}

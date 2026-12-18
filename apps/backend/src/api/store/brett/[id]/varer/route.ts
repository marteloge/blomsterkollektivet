import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesBrettgrunnlag, tilBrett } from "../../../../../lib/brett"
import { antallSkjema, settAntallPaBrettWorkflow } from "../../../../../workflows/brett/sett-antall-pa-brett"

// POST /store/brett/:id/varer   { vare_id, antall }
// Setter hvor mye kunden har av én vare: antall plugger for en sort, antall pakker for en pakke. Null tar den bort.
// Svaret er hele brettet etter endringen, med rabatten regnet på nytt.
export async function POST(req: MedusaRequest<z.infer<typeof antallSkjema>>, res: MedusaResponse) {
  await settAntallPaBrettWorkflow(req.scope).run({ input: { ...req.validatedBody, cart_id: req.params.id } })
  res.json({ brett: tilBrett((await lesBrettgrunnlag(req.scope, req.params.id))!) })
}

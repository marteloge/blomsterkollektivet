import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde, lesMinSide } from "../../../../../lib/bonde"
import type { HendelseEndring } from "../../../../../workflows/bondeside/skjema"
import { oppdaterHendelseWorkflow, slettHendelseWorkflow } from "../../../../../workflows/bondeside/hendelser"

// POST /store/bonde/hendelser/:id   { tittel?, dato?, ... }
// Endrer en hendelse. Felt som ikke er med, blir stående.
export async function POST(req: AuthenticatedMedusaRequest<HendelseEndring>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await oppdaterHendelseWorkflow(req.scope).run({
    input: { ...req.validatedBody, id: req.params.id, bonde_id: bonde.id },
  })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

// DELETE /store/bonde/hendelser/:id
export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await slettHendelseWorkflow(req.scope).run({ input: { id: req.params.id, bonde_id: bonde.id } })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

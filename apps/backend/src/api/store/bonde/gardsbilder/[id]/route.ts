import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde, lesMinSide } from "../../../../../lib/bonde"
import { endreGardsbildeSkjema } from "../../../../../workflows/bondeside/skjema"
import { oppdaterGardsbildeWorkflow, slettGardsbildeWorkflow } from "../../../../../workflows/bondeside/gardsbilder"

// POST /store/bonde/gardsbilder/:id   { fil?, album?, tekst?, fokus? }
export async function POST(
  req: AuthenticatedMedusaRequest<z.output<typeof endreGardsbildeSkjema>>,
  res: MedusaResponse
) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await oppdaterGardsbildeWorkflow(req.scope).run({
    input: { ...req.validatedBody, id: req.params.id, bonde_id: bonde.id },
  })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

// DELETE /store/bonde/gardsbilder/:id
export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await slettGardsbildeWorkflow(req.scope).run({ input: { id: req.params.id, bonde_id: bonde.id } })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

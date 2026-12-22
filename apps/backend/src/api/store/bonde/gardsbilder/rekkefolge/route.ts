import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde, lesMinSide } from "../../../../../lib/bonde"
import { gardsbilderekkefolgeSkjema } from "../../../../../workflows/bondeside/skjema"
import { sorterGardsbilderWorkflow } from "../../../../../workflows/bondeside/gardsbilder"

// POST /store/bonde/gardsbilder/rekkefolge   { ider }
// Ny rekkefølge på alle bildene, slik bonden dro dem.
export async function POST(
  req: AuthenticatedMedusaRequest<z.output<typeof gardsbilderekkefolgeSkjema>>,
  res: MedusaResponse
) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await sorterGardsbilderWorkflow(req.scope).run({ input: { bonde_id: bonde.id, ider: req.validatedBody.ider } })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

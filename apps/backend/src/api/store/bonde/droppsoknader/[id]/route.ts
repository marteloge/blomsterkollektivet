import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../../lib/bonde"
import { lesSoknadForBonde } from "../../../../../lib/droppsoknad"
import { feil } from "../../../../../lib/tekster"
import { lagreUtkastWorkflow } from "../../../../../workflows/dropp/droppsoknad"
import { lagreUtkastSkjema } from "../../../../../workflows/dropp/skjema"

// GET /store/bonde/droppsoknader/:id
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const soknad = await lesSoknadForBonde(req.scope, req.params.id, bonde.id)
  if (!soknad) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeSoknaden")
  }
  res.json({ soknad })
}

// POST /store/bonde/droppsoknader/:id   { utkast }
// Lagrer utkastet. Det kan være halvferdig. Bare mens søknaden er et utkast.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof lagreUtkastSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await lagreUtkastWorkflow(req.scope).run({
    input: { id: req.params.id, bonde_id: bonde.id, utkast: req.validatedBody.utkast },
  })
  res.json({ soknad: await lesSoknadForBonde(req.scope, req.params.id, bonde.id) })
}

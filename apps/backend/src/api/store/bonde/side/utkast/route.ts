import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde, lesMinSide } from "../../../../../lib/bonde"
import { utkastSkjema } from "../../../../../workflows/bondeside/skjema"
import { lagreSideutkastWorkflow } from "../../../../../workflows/bondeside/side"

// POST /store/bonde/side/utkast   { utkast }
// Det bonden holder på med, til forhåndsvisningen (/bonde/<bonde>?utkast=1). Delene som er med, vises over det
// som er lagret.
export async function POST(req: AuthenticatedMedusaRequest<z.output<typeof utkastSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await lagreSideutkastWorkflow(req.scope).run({ input: { bonde_id: bonde.id, utkast: req.validatedBody.utkast } })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

// DELETE /store/bonde/side/utkast
// Forkaster utkastet. Siden er som lagret.
export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await lagreSideutkastWorkflow(req.scope).run({ input: { bonde_id: bonde.id, utkast: null } })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

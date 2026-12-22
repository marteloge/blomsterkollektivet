import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde, lesMinSide } from "../../../../lib/bonde"
import type { NyHendelse } from "../../../../workflows/bondeside/skjema"
import { opprettHendelseWorkflow } from "../../../../workflows/bondeside/hendelser"

// POST /store/bonde/hendelser   { type, tittel, dato, ... }
// En ny hendelse under «Hva skjer» på bondens side.
export async function POST(req: AuthenticatedMedusaRequest<NyHendelse>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await opprettHendelseWorkflow(req.scope).run({ input: { ...req.validatedBody, bonde_id: bonde.id } })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

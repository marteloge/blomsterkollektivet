import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { finnForBonde } from "../../../../../../lib/samtale"
import type { Meldinn } from "../../../../../../workflows/samtale/skjema"
import { meldSamtaleWorkflow } from "../../../../../../workflows/samtale/status"

// POST /store/bonde/samtaler/:id/meld   { grunn }
// Bonden melder inn samtalen til oss. Først nå kan Marte se den.
export async function POST(req: AuthenticatedMedusaRequest<Meldinn>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const samtale = await finnForBonde(req.scope, bonde.id, req.params.id)
  await meldSamtaleWorkflow(req.scope).run({ input: { samtale, av: "bonde", grunn: req.validatedBody.grunn } })
  res.json({ ok: true })
}

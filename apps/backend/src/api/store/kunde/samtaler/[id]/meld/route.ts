import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { finnForKunde } from "../../../../../../lib/samtale"
import type { Meldinn } from "../../../../../../workflows/samtale/skjema"
import { meldSamtaleWorkflow } from "../../../../../../workflows/samtale/status"

// POST /store/kunde/samtaler/:id/meld   { grunn }
// Kunden melder inn samtalen fra Min side.
export async function POST(req: AuthenticatedMedusaRequest<Meldinn>, res: MedusaResponse) {
  const samtale = await finnForKunde(req.scope, req.auth_context.actor_id, req.params.id)
  await meldSamtaleWorkflow(req.scope).run({ input: { samtale, av: "kunde", grunn: req.validatedBody.grunn } })
  res.json({ ok: true })
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesInnboks } from "../../../../../../lib/vurdering"
import { meldVurderingWorkflow } from "../../../../../../workflows/vurdering/meld"
import type { meldSkjema } from "../../../../../../workflows/vurdering/skjema"

// POST /store/bonde/vurderinger/:id/meld
// Meld en omtale til Blomsterkollektivet. Den står på siden mens vi ser på den. Svaret er hele innboksen på nytt.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof meldSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await meldVurderingWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, vurdering_id: req.params.id, ...req.validatedBody },
  })
  res.json({ innboks: await lesInnboks(req.scope, bonde.id, req.locale) })
}

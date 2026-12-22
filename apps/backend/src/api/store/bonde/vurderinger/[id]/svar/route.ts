import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesInnboks } from "../../../../../../lib/vurdering"
import type { svarSkjema } from "../../../../../../workflows/vurdering/skjema"
import { svarPaVurderingWorkflow } from "../../../../../../workflows/vurdering/svar"

// POST /store/bonde/vurderinger/:id/svar
// Svar under en omtale (offentlig) eller på e-post til en tilbakemelding. Svaret er hele innboksen på nytt.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof svarSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await svarPaVurderingWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, vurdering_id: req.params.id, ...req.validatedBody },
  })
  res.json({ innboks: await lesInnboks(req.scope, bonde.id, req.locale) })
}

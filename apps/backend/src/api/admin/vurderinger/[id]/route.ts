import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { z } from "@medusajs/framework/zod"
import { lesMeldte } from "../../../../lib/vurdering"
import { behandleMeldtVurderingWorkflow } from "../../../../workflows/vurdering/behandle"
import type { behandleSkjema } from "../../../../workflows/vurdering/skjema"

// POST /admin/vurderinger/:id   { handling: "fjern" | "behold", grunn }
// Fjerner en meldt omtale (grunnen må stå) eller lar den stå. :id er omtalen. Svaret er listen på nytt.
export async function POST(req: MedusaRequest<z.infer<typeof behandleSkjema>>, res: MedusaResponse) {
  await behandleMeldtVurderingWorkflow(req.scope).run({
    input: { vurdering_id: req.params.id, handling: req.validatedBody.handling, grunn: req.validatedBody.grunn },
  })
  res.json({ meldinger: await lesMeldte(req.scope, false) })
}

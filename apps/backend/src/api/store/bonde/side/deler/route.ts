import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde, lesMinSide } from "../../../../../lib/bonde"
import { delerSkjema } from "../../../../../workflows/bondeside/skjema"
import { lagreSidedelWorkflow } from "../../../../../workflows/bondeside/side"

// POST /store/bonde/side/deler   { rekkefolge, skjult }
// Rekkefølgen og hva som er skjult, lagres med en gang. Reglene (toppen først, følg og selger sist, hver del én
// gang, de faste delene kan ikke skjules) står i skjemaet.
export async function POST(req: AuthenticatedMedusaRequest<z.output<typeof delerSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await lagreSidedelWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, del: "deler", verdi: req.validatedBody },
  })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

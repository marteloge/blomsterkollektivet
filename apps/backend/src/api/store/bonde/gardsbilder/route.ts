import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde, lesMinSide } from "../../../../lib/bonde"
import { nyttGardsbildeSkjema } from "../../../../workflows/bondeside/skjema"
import { opprettGardsbildeWorkflow } from "../../../../workflows/bondeside/gardsbilder"

// POST /store/bonde/gardsbilder   { fil, album, tekst?, fokus? }
// Et bilde under «Bilder» på bondens side. Filen er lastet opp først, med /store/bonde/bilder.
export async function POST(
  req: AuthenticatedMedusaRequest<z.output<typeof nyttGardsbildeSkjema>>,
  res: MedusaResponse
) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await opprettGardsbildeWorkflow(req.scope).run({ input: { ...req.validatedBody, bonde_id: bonde.id } })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

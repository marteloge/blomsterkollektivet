import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde, lesOnsker } from "../../../../lib/bonde"
import { leggTilOnskeWorkflow, onskeSkjema } from "../../../../workflows/bondeside/onsker"

// POST /store/bonde/onsker   { funksjon }
// Bonden vil ha en funksjon som kommer. Svaret er alle ønskene hennes.
export async function POST(req: AuthenticatedMedusaRequest<z.output<typeof onskeSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await leggTilOnskeWorkflow(req.scope).run({ input: { bonde_id: bonde.id, funksjon: req.validatedBody.funksjon } })
  res.json({ onsker: await lesOnsker(req.scope, bonde.id) })
}

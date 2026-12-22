import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesForslagForBonde } from "../../../../../../lib/sortforslag"
import { rettSortforslagWorkflow, forslagsrettingSkjema } from "../../../../../../workflows/plantebibliotek/sortforslag"

// POST /store/bonde/sortforslag/:id/rett   { sort, art?, bilder }
// Bonden har rettet forslaget etter beskjeden fra administrator, og sender det på nytt. Arten kan ikke byttes.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof forslagsrettingSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await rettSortforslagWorkflow(req.scope).run({ input: { ...req.validatedBody, id: req.params.id, bonde_id: bonde.id } })
  const forslag = await lesForslagForBonde(req.scope, bonde.id)
  res.json({ forslag: forslag.find((f) => f.id === req.params.id) })
}

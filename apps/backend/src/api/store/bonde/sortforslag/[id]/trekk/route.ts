import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { trekkSortforslagWorkflow } from "../../../../../../workflows/plantebibliotek/sortforslag"

// POST /store/bonde/sortforslag/:id/trekk
// Bonden trekker et forslag som venter på svar eller skal rettes. Det slettes, så navnet blir ledig igjen.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await trekkSortforslagWorkflow(req.scope).run({ input: { id: req.params.id, bonde_id: bonde.id } })
  res.json({ id: req.params.id, slettet: true })
}

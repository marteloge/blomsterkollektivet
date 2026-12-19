import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { droppstatusSkjema, settDroppstatusWorkflow } from "../../../../../../workflows/dropp/sett-droppstatus"

// POST /store/bonde/dropp/:handle/status   { status }
// Bonden åpner eller stenger sitt eget dropp for bestilling.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof droppstatusSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await settDroppstatusWorkflow(req.scope).run({
    input: { handle: req.params.handle, bonde_id: bonde.id, status: req.validatedBody.status },
  })
  res.json({ dropp: result })
}

import { MedusaStoreRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesBrettgrunnlag, tilBrett } from "../../../../../lib/brett"
import { opprettBrettWorkflow } from "../../../../../workflows/brett/opprett-brett"

// POST /store/dropp/:handle/brett
// Lager et tomt brett i droppet. Butikken tar vare på id-en, og bruker den i /store/brett/:id.
export async function POST(req: MedusaStoreRequest, res: MedusaResponse) {
  const { result } = await opprettBrettWorkflow(req.scope).run({
    input: { dropp: req.params.handle, salgskanal_id: req.publishable_key_context.sales_channel_ids[0] },
  })
  res.status(201).json({ brett: tilBrett((await lesBrettgrunnlag(req.scope, result.id))!) })
}

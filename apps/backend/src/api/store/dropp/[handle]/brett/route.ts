import { AuthContext, MedusaResponse, MedusaStoreRequest } from "@medusajs/framework/http"
import { lesBrettgrunnlag, tilBrett } from "../../../../../lib/brett"
import { opprettBrettWorkflow } from "../../../../../workflows/brett/opprett-brett"

// POST /store/dropp/:handle/brett
// Lager et tomt brett i droppet. Butikken tar vare på id-en, og bruker den i /store/brett/:id.
// Innlogging er ikke påkrevd. Er kunden logget inn, blir brettet hennes.
export async function POST(req: MedusaStoreRequest & { auth_context?: AuthContext }, res: MedusaResponse) {
  const { result } = await opprettBrettWorkflow(req.scope).run({
    input: {
      dropp: req.params.handle,
      salgskanal_id: req.publishable_key_context.sales_channel_ids[0],
      kunde_id: req.auth_context?.actor_id || undefined,
      locale: req.locale,
    },
  })
  res.status(201).json({ brett: tilBrett((await lesBrettgrunnlag(req.scope, result.id))!) })
}

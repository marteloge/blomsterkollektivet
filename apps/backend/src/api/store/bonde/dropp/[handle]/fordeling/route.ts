import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import {
  type Fordelingsinn,
  lesFordelingWorkflow,
  settFordelingWorkflow,
} from "../../../../../../workflows/dropp/fordeling"

// GET /store/bonde/dropp/:handle/fordeling
// Medbøndene i droppet, og hver sort med pluggene i droppet og antallet hver medbonde har. Bare hovedbonden.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await lesFordelingWorkflow(req.scope).run({ input: { handle: req.params.handle, bonde_id: bonde.id } })
  res.json({ fordeling: result })
}

// POST /store/bonde/dropp/:handle/fordeling   { medbonder: [handle], andeler: [{ vare_id, bonde, antall }] }
// Bytter ut medbøndene og andelene. Reglene står i src/workflows/dropp/fordeling.ts. Svarer med fordelingen slik den
// ble lagret.
export async function POST(req: AuthenticatedMedusaRequest<Fordelingsinn>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await settFordelingWorkflow(req.scope).run({
    input: { ...req.validatedBody, handle: req.params.handle, bonde_id: bonde.id, kilde: "bakrommet", nokkel_id: null },
  })
  const { result } = await lesFordelingWorkflow(req.scope).run({ input: { handle: req.params.handle, bonde_id: bonde.id } })
  res.json({ fordeling: result })
}

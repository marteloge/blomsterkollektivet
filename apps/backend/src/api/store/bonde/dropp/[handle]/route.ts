import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../lib/bonde"
import { lesDroppForEndring, tilBonden } from "../../../../../lib/droppendring"
import { endreDroppWorkflow } from "../../../../../workflows/dropp/endre-dropp"
import { Droppendring } from "../../../../../workflows/dropp/skjema"

// GET /store/bonde/dropp/:handle
// Bondens eget dropp slik hun endrer det: tekstene, fristen, og sortene med pris, antall og hvor mange som er bestilt.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ dropp: tilBonden(await lesDroppForEndring(req.scope, req.params.handle, bonde.id)) })
}

// POST /store/bonde/dropp/:handle   { navn?, ingress?, sendes?, tagger?, frist?, toppbilde?, varer? }
// Endrer et dropp som er lagt ut. Bare det som sendes, endres. Reglene står i src/workflows/dropp/endre-dropp.ts.
export async function POST(req: AuthenticatedMedusaRequest<Droppendring>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await endreDroppWorkflow(req.scope).run({
    input: { ...req.validatedBody, handle: req.params.handle, bonde_id: bonde.id },
  })
  res.json({ dropp: tilBonden(await lesDroppForEndring(req.scope, req.params.handle, bonde.id)) })
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../lib/bonde"
import { lesDroppForEndring, tilBonden } from "../../../../../lib/droppendring"
import { endreDroppWorkflow } from "../../../../../workflows/dropp/endre-dropp"
import { Droppendring } from "../../../../../workflows/dropp/skjema"

// GET /store/bonde/dropp/:handle
// Droppet slik bonden endrer det: tekstene, fristen, og sortene med pris, antall og hvor mange som er bestilt.
// For hovedbonden og medbøndene i droppet. rolle sier hvem hun er, og min på hver sort om den er hennes å endre.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ dropp: tilBonden(await lesDroppForEndring(req.scope, req.params.handle, bonde.id, "bonder")) })
}

// POST /store/bonde/dropp/:handle   { navn?, ingress?, sendes?, tagger?, frist?, toppbilde?, varer? }
// Endrer et dropp som er lagt ut. Bare det som sendes, endres. En medbonde kan bare sende varer, og bare sine egne.
// Reglene står i src/workflows/dropp/endre-dropp.ts.
export async function POST(req: AuthenticatedMedusaRequest<Droppendring>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await endreDroppWorkflow(req.scope).run({
    input: { ...req.validatedBody, handle: req.params.handle, bonde_id: bonde.id },
  })
  res.json({ dropp: tilBonden(await lesDroppForEndring(req.scope, req.params.handle, bonde.id, "bonder")) })
}

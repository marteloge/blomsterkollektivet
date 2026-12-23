import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesRabattkortet } from "../../../../../../lib/rabattkode"
import { lagRabattkodeWorkflow, stoppRabattkodeWorkflow } from "../../../../../../workflows/dropp/rabattkode"

// Bondens rabattkode for sluttsalget i sitt eget dropp (src/workflows/dropp/rabattkode.ts). Andres dropp finnes ikke.

// GET /store/bonde/dropp/:handle/rabattkode?prosent=
// Fristene og fasen, koden som ikke er stoppet (eller den sist stoppede) med hvor mange bestillinger som har brukt
// den, og regnestykket for hva kunden ender på, med prosenten bonden skriver inn før hun lager koden.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const prosent = Number(req.query.prosent)
  res.json({
    rabattkort: await lesRabattkortet(req.scope, req.params.handle, bonde.id, Number.isFinite(prosent) ? prosent : undefined),
  })
}

// POST /store/bonde/dropp/:handle/rabattkode   { kode, prosent, hvem }
// Lager koden. Skjemaet og reglene kontrolleres i arbeidsflyten.
export async function POST(req: AuthenticatedMedusaRequest<Record<string, unknown>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { kode, prosent, hvem } = req.body ?? {}
  await lagRabattkodeWorkflow(req.scope).run({
    input: { handle: req.params.handle, bonde_id: bonde.id, kode, prosent, hvem },
  })
  res.json({ rabattkort: await lesRabattkortet(req.scope, req.params.handle, bonde.id) })
}

// DELETE /store/bonde/dropp/:handle/rabattkode
// Stopper koden. Den virker ikke lenger, men står igjen for bestillingene som brukte den.
export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await stoppRabattkodeWorkflow(req.scope).run({ input: { handle: req.params.handle, bonde_id: bonde.id } })
  res.json({ rabattkort: await lesRabattkortet(req.scope, req.params.handle, bonde.id) })
}

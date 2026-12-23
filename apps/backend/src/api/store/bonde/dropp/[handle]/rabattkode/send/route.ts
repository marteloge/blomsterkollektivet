import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../../lib/bonde"
import { lesKodeutsending, sendRabattkodeWorkflow } from "../../../../../../../workflows/dropp/send-rabattkode"

// E-posten med rabattkoden i sluttsalget (src/workflows/dropp/send-rabattkode.ts). Bondens eget dropp. Andres dropp
// finnes ikke.

// GET /store/bonde/dropp/:handle/rabattkode/send
// Hvor mange som får e-posten i hver gruppe nå (bare antall), om den kan sendes, og når den ble sendt og til hvor
// mange. utsending er null når droppet ikke har noen kode i bruk.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ utsending: await lesKodeutsending(req.scope, req.params.handle, bonde.id) })
}

// POST /store/bonde/dropp/:handle/rabattkode/send
// Sender koden til gruppene som ikke har fått den. Reglene kontrolleres i arbeidsflyten.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await sendRabattkodeWorkflow(req.scope).run({ input: { handle: req.params.handle, bonde_id: bonde.id } })
  res.json({ utsending: await lesKodeutsending(req.scope, req.params.handle, bonde.id) })
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lesInnboks } from "../../../../lib/foresporsel"

// GET /store/bonde/foresporsler
// Forespørslene bonden har fått, nyeste først, med alt kunden skrev og hvor langt hun har kommet med hver.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { id } = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ foresporsler: await lesInnboks(req.scope, id, req.locale) })
}

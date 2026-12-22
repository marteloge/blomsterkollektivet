import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { erType, lesSamtalerForBonde } from "../../../../lib/samtale"

// GET /store/bonde/samtaler?type=&ulest=1&q=&offset=
// Bondens innboks: nyeste aktivitet først, 50 om gangen. ulest er hvor mange samtaler som har uleste meldinger.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { type, ulest, q, offset } = req.query
  const { samtaler, antall, ulest: uleste } = await lesSamtalerForBonde(req.scope, bonde.id, {
    type: typeof type === "string" && erType(type) ? type : undefined,
    ulest: ulest === "1",
    q: typeof q === "string" ? q.slice(0, 100) : undefined,
    offset: Math.max(0, Number(offset) || 0),
  })
  res.json({ samtaler, ulest: uleste, antall })
}

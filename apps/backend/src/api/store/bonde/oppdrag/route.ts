import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lesOppdrag } from "../../../../lib/foresporsel"
import { lagreOppdragWorkflow } from "../../../../workflows/foresporsel/oppdrag"
import type { Oppdrag } from "../../../../workflows/foresporsel/skjema"

// GET /store/bonde/oppdrag
// Det bonden tar av oppdrag til forespørslene, fargene fra sortene på siden hennes, og svartiden fra «Ta kontakt».
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { id } = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ oppdrag: await lesOppdrag(req.scope, id) })
}

// POST /store/bonde/oppdrag   { foresporsler, anledninger, produkter, henting, leveringsradius_km, sender_med_posten,
//   sproyter }
export async function POST(req: AuthenticatedMedusaRequest<Oppdrag>, res: MedusaResponse) {
  const { result } = await lagreOppdragWorkflow(req.scope).run({
    input: { ...req.validatedBody, kunde_id: req.auth_context.actor_id },
  })
  res.json({ oppdrag: await lesOppdrag(req.scope, result.id) })
}

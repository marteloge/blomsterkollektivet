import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lesSoknaderForBonde, lesSoknadForBonde } from "../../../../lib/droppsoknad"
import { sokOmDroppWorkflow } from "../../../../workflows/dropp/droppsoknad"
import { droppsoknadSkjema } from "../../../../workflows/dropp/skjema"

// GET /store/bonde/droppsoknader
// Bondens søknader om dropp, med utkastene. Nyeste først.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ soknader: await lesSoknaderForBonde(req.scope, bonde.id) })
}

// POST /store/bonde/droppsoknader   { navn, innhold, sendes }
// Bonden søker om et dropp. Administrator godkjenner før hun kan sette det opp.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof droppsoknadSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result: id } = await sokOmDroppWorkflow(req.scope).run({
    input: { ...req.validatedBody, bonde_id: bonde.id },
  })
  res.status(201).json({ soknad: await lesSoknadForBonde(req.scope, id, bonde.id) })
}

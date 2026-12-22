import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesSoknadForBonde } from "../../../../../../lib/droppsoknad"
import { rettSoknadWorkflow } from "../../../../../../workflows/dropp/droppsoknad"
import { droppsoknadSkjema } from "../../../../../../workflows/dropp/skjema"

// POST /store/bonde/droppsoknader/:id/rett   { navn, sendes, prising, sending, pakking, sorter?, innhold? }
// Bonden har rettet søknaden etter beskjeden fra administrator, og sender den på nytt. Samme skjema som en ny søknad.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof droppsoknadSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await rettSoknadWorkflow(req.scope).run({ input: { ...req.validatedBody, id: req.params.id, bonde_id: bonde.id } })
  res.json({ soknad: await lesSoknadForBonde(req.scope, req.params.id, bonde.id) })
}

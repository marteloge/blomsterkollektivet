import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { bildeSkjema, lagreBilde } from "../../../../lib/bilder"
import { krevGodkjentBonde } from "../../../../lib/bonde"

// POST /store/bonde/bilder   { filnavn, type, innhold }
// Bonden laster opp et bilde: toppbildet til et dropp, eller et bilde av en sort hun foreslår.
// Svaret er adressen bildet fikk.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof bildeSkjema>>, res: MedusaResponse) {
  await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.status(201).json({ url: await lagreBilde(req.scope, req.validatedBody) })
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { krevGodkjentBonde, lesOnsker } from "../../../../../lib/bonde"
import { feil } from "../../../../../lib/tekster"
import { ONSKEFUNKSJONER } from "../../../../../modules/bonde/models/onske"
import { fjernOnskeWorkflow } from "../../../../../workflows/bondeside/onsker"

// DELETE /store/bonde/onsker/:funksjon
// Bonden angrer ønsket. Svaret er ønskene hun har igjen.
export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const funksjon = ONSKEFUNKSJONER.find((f) => f === req.params.funksjon)
  if (!funksjon) {
    throw feil(MedusaError.Types.INVALID_DATA, "skjema.side.ugyldigValg")
  }
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await fjernOnskeWorkflow(req.scope).run({ input: { bonde_id: bonde.id, funksjon } })
  res.json({ onsker: await lesOnsker(req.scope, bonde.id) })
}

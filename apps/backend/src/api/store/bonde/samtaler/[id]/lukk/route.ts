import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { finnForBonde } from "../../../../../../lib/samtale"
import { settSamtalestatusWorkflow } from "../../../../../../workflows/samtale/status"

// POST /store/bonde/samtaler/:id/lukk
// Lukker samtalen. Den tar ikke imot flere meldinger før bonden åpner den igjen. Svaret er statusen.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const s = await finnForBonde(req.scope, bonde.id, req.params.id)
  await settSamtalestatusWorkflow(req.scope).run({
    input: { samtale: s, status: "lukket", av: "bonde" },
  })
  res.json({ id: s.id, status: "lukket", lukket_av: "bonde" })
}

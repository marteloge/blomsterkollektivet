import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { finnForBonde } from "../../../../../../lib/samtale"
import type { Meldingsinn } from "../../../../../../workflows/samtale/skjema"
import { skrivMeldingWorkflow } from "../../../../../../workflows/samtale/skriv"

// POST /store/bonde/samtaler/:id/meldinger   { tekst }
// Bonden skriver. Svaret er meldingen. Kunden får e-post fra jobben (src/jobs/samtalevarsler.ts).
export async function POST(req: AuthenticatedMedusaRequest<Meldingsinn>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const s = await finnForBonde(req.scope, bonde.id, req.params.id)
  const { result } = await skrivMeldingWorkflow(req.scope).run({
    input: { samtale_id: s.id, fra: "bonde", tekst: req.validatedBody.tekst },
  })
  res.json(result)
}

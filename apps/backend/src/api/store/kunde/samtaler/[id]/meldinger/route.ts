import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { avsender, svarForMange } from "../../../../../../lib/grense"
import { finnForKunde, kundegrense } from "../../../../../../lib/samtale"
import type { Meldingsinn } from "../../../../../../workflows/samtale/skjema"
import { skrivMeldingWorkflow } from "../../../../../../workflows/samtale/skriv"

// POST /store/kunde/samtaler/:id/meldinger   { tekst }
// Kunden skriver fra Min side. Samme grense som med lenken.
export async function POST(req: AuthenticatedMedusaRequest<Meldingsinn>, res: MedusaResponse) {
  const s = await finnForKunde(req.scope, req.auth_context.actor_id, req.params.id)
  if (!kundegrense(`${s.id}:${avsender(req)}`)) {
    return svarForMange(req, res, "feil.samtale.forMange")
  }
  const { result } = await skrivMeldingWorkflow(req.scope).run({
    input: { samtale_id: s.id, fra: "kunde", tekst: req.validatedBody.tekst },
  })
  res.json(result)
}

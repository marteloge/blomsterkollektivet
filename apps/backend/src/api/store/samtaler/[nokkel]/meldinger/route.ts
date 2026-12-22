import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { avsender, svarForMange } from "../../../../../lib/grense"
import { finnMedNokkel, kundegrense } from "../../../../../lib/samtale"
import type { Meldingsinn } from "../../../../../workflows/samtale/skjema"
import { skrivMeldingWorkflow } from "../../../../../workflows/samtale/skriv"

// POST /store/samtaler/:nokkel/meldinger   { tekst }
// Kunden skriver med lenken. Høyst 30 meldinger i timen per samtale og avsender. Svaret er meldingen.
export async function POST(req: MedusaRequest<Meldingsinn>, res: MedusaResponse) {
  const s = await finnMedNokkel(req.scope, req.params.nokkel)
  if (!kundegrense(`${s.id}:${avsender(req)}`)) {
    return svarForMange(req, res, "feil.samtale.forMange")
  }
  const { result } = await skrivMeldingWorkflow(req.scope).run({
    input: { samtale_id: s.id, fra: "kunde", tekst: req.validatedBody.tekst },
  })
  res.json(result)
}

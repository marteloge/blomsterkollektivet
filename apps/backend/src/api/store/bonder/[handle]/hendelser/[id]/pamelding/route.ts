import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { avsender, lagGrense } from "../../../../../../../lib/grense"
import { feil, oversettFeil, sprakFra } from "../../../../../../../lib/tekster"
import { meldPaWorkflow } from "../../../../../../../workflows/pamelding/meld-pa"
import type { Pameldingsskjema } from "../../../../../../../workflows/pamelding/skjema"

// Høyst ti påmeldinger per avsender i timen (src/lib/grense.ts: telleren ligger i minnet, Redis i drift).
const underGrensen = lagGrense(10, 60 * 60 * 1000)

// POST /store/bonder/:handle/hendelser/:id/pamelding   { dato, navn, epost, antall, telefon?, melding?, felle? }
// Påmelding fra bondens side. Svaret har nøkkelen til påmeldingen, så butikken kan vise den (/pamelding/<nokkel>).
export async function POST(req: AuthenticatedMedusaRequest<Pameldingsskjema>, res: MedusaResponse) {
  if (!underGrensen(avsender(req))) {
    // 429 har ingen egen type i Medusa. Svaret lages derfor her, oversatt som de andre feilene.
    const { message } = oversettFeil(feil("too_many_requests", "feil.pamelding.forMange"), req.locale)
    res.status(429).json({ type: "too_many_requests", message })
    return
  }
  const { felle, ...skjema } = req.validatedBody
  // Er fella fylt ut, er det en robot. Svaret ser likt ut, men ingenting lagres eller sendes.
  if (felle?.trim()) {
    res.json({ ok: true, nokkel: null })
    return
  }
  const { result } = await meldPaWorkflow(req.scope).run({
    input: {
      ...skjema,
      handle: req.params.handle,
      hendelse_id: req.params.id,
      sprak: sprakFra(req.locale),
      kunde_id: req.auth_context?.actor_id || null,
    },
  })
  res.json({ ok: true, nokkel: result.nokkel })
}

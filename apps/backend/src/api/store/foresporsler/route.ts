import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { landFor } from "../../../lib/foresporsel"
import { avsender, lagGrense } from "../../../lib/grense"
import { feil, oversettFeil, sprakFra } from "../../../lib/tekster"
import { folgWorkflow } from "../../../workflows/folging/folg"
import { sendForesporselWorkflow } from "../../../workflows/foresporsel/send"
import type { ForesporselInn } from "../../../workflows/foresporsel/skjema"

// Høyst fem forespørsler per avsender i timen (src/lib/grense.ts).
const underGrensen = lagGrense(5, 60 * 60 * 1000)

// POST /store/foresporsler   { anledning, sted, ..., bonder: [handle], navn, epost, telefon?, nyhetsbrev?, felle? }
// Kunden sender ønsket sitt til opptil fem godkjente bønder. Ingen konto trengs. Språket og landet er butikkens.
export async function POST(req: MedusaRequest<ForesporselInn>, res: MedusaResponse) {
  if (!underGrensen(avsender(req))) {
    // 429 har ingen egen type i Medusa. Svaret lages derfor her, oversatt som de andre feilene.
    const { message } = oversettFeil(feil("too_many_requests", "feil.foresporsel.forMange"), req.locale)
    res.status(429).json({ type: "too_many_requests", message })
    return
  }
  const sprak = sprakFra(req.locale)
  const { result } = await sendForesporselWorkflow(req.scope).run({
    input: { ...req.validatedBody, sprak, land: landFor(sprak) },
  })
  // Boksen for nyhetsbrevet er et eget ja, som når hun følger noe (src/workflows/folging/folg.ts). Går det ikke, er
  // forespørselen likevel sendt, så feilen logges bare.
  if (result.id && req.validatedBody.nyhetsbrev) {
    const { errors } = await folgWorkflow(req.scope).run({
      input: { mal: { type: "nyhetsbrev" }, epost: req.validatedBody.epost, kilde: "/foresporsel", sprak },
      throwOnError: false,
    })
    if (errors.length) {
      req.scope.resolve(ContainerRegistrationKeys.LOGGER).warn(`Fikk ikke meldt på nyhetsbrevet fra en forespørsel`)
    }
  }
  res.json({ ok: true })
}

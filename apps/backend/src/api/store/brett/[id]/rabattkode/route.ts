import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesBrettgrunnlag, tilBrett } from "../../../../../lib/brett"
import { avsender, lagGrense, svarForMange } from "../../../../../lib/grense"
import { sprakFra } from "../../../../../lib/tekster"
import { settRabattkodePaBrettWorkflow } from "../../../../../workflows/brett/rabattkode"

// Høyst 20 koder per avsender og 10 per brett i timen (src/lib/grense.ts), så ingen kan prøve seg fram til en kode.
// En kunde som skriver koden feil et par ganger, merker ingenting.
const TIME = 60 * 60 * 1000
const perAvsender = lagGrense(20, TIME)
const perBrett = lagGrense(10, TIME)

// POST /store/brett/:id/rabattkode   { kode }
// Legger bondens rabattkode på brettet. Den virker bare i sluttsalget (src/lib/rabattkode.ts). Gjelder den ikke,
// svarer ruten med hvorfor, skrevet for kunden, og ingenting lagres. Svaret er hele brettet med rabatten regnet på nytt.
export async function POST(req: MedusaRequest<{ kode?: unknown }>, res: MedusaResponse) {
  if (!perAvsender(avsender(req)) || !perBrett(req.params.id)) {
    return svarForMange(req, res, "feil.rabattkode.forMange")
  }
  await settRabattkodePaBrettWorkflow(req.scope).run({
    input: { cart_id: req.params.id, kode: req.body?.kode ?? "", sprak: sprakFra(req.locale) },
  })
  res.json({ brett: tilBrett((await lesBrettgrunnlag(req.scope, req.params.id))!) })
}

// DELETE /store/brett/:id/rabattkode
// Tar rabattkoden bort fra brettet.
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  await settRabattkodePaBrettWorkflow(req.scope).run({
    input: { cart_id: req.params.id, kode: null, sprak: sprakFra(req.locale) },
  })
  res.json({ brett: tilBrett((await lesBrettgrunnlag(req.scope, req.params.id))!) })
}

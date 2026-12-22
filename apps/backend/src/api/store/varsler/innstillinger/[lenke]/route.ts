import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { abonnentFraLenke } from "../../../../../workflows/folging/felles"
import { endreVarslerWorkflow, lesInnstillinger } from "../../../../../workflows/folging/innstillinger"
import type { Endring } from "../../../../../workflows/folging/skjema"
import { sprakFra } from "../../../../../lib/tekster"

// GET /store/varsler/innstillinger/:lenke
// Innstillingene fra «Velg hva du får» i en e-post, uten innlogging. Lenken er signert (src/lib/folging.ts), og kan
// bare se og endre varslene. En gammel lenke gir 404 med en melding om å bruke den nyeste e-posten.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const abonnent = await abonnentFraLenke(req.scope, req.params.lenke)
  res.json({ innstillinger: await lesInnstillinger(req.scope, abonnent) })
}

// POST /store/varsler/innstillinger/:lenke   { handling, ... }
// Én endring, lagret med en gang. Svaret er innstillingene etterpå.
export async function POST(req: MedusaRequest<Endring>, res: MedusaResponse) {
  const abonnent = await abonnentFraLenke(req.scope, req.params.lenke)
  await endreVarslerWorkflow(req.scope).run({
    input: { abonnent_id: abonnent.id, endring: req.validatedBody, kilde: "innstillinger", sprak: sprakFra(req.locale) },
  })
  res.json({ innstillinger: await lesInnstillinger(req.scope, await abonnentFraLenke(req.scope, req.params.lenke)) })
}

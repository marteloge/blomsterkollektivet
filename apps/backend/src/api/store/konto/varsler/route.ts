import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { sprakFra } from "../../../../lib/tekster"
import { abonnentForKunde, folgingene } from "../../../../workflows/folging/felles"
import { endreVarslerWorkflow, lesInnstillinger, tommeInnstillinger } from "../../../../workflows/folging/innstillinger"
import { sendKoblingWorkflow } from "../../../../workflows/folging/kobling"
import type { Endring } from "../../../../workflows/folging/skjema"

// Innstillingene under Min side (/konto/varsler). Bare en konto som har bevist adressen sin (innlogget med Google eller
// lenke på e-post, eller med lenken i e-posten «Koble varslene til kontoen din»), ser og endrer varslene til adressen.
// Medusa sjekker ikke adressen når en konto lages, så uten bevis kunne hvem som helst ta over varslene til en annen.

// GET /store/konto/varsler?send=1
// Bevist: { innstillinger, bekreftelse: null }. Ikke bevist: { innstillinger: null, bekreftelse: { epost, sendt_at } },
// uten data fra en abonnent med samme adresse. Med send=1 (siden /konto/varsler) sendes lenken første gang
// (src/workflows/folging/kobling.ts). Følg-knappen spør uten, så den sender ingenting.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { kunde, abonnent, bevist } = await abonnentForKunde(
    req.scope,
    req.auth_context.actor_id,
    req.auth_context.auth_identity_id
  )
  if (!bevist) {
    if (req.query.send === "1") {
      const { result } = await sendKoblingWorkflow(req.scope).run({
        input: { kunde_id: kunde.id, sprak: sprakFra(req.locale), tving: false },
      })
      res.json({ innstillinger: null, bekreftelse: { epost: result.epost, sendt_at: result.sendt_at } })
      return
    }
    const [kobling] = await folgingene(req.scope).listKontokoblings({ kunde_id: kunde.id }, { take: 1 })
    res.json({ innstillinger: null, bekreftelse: { epost: kunde.email, sendt_at: kobling?.sendt_at ?? null } })
    return
  }
  res.json({
    innstillinger: abonnent
      ? await lesInnstillinger(req.scope, abonnent)
      : tommeInnstillinger(kunde.email, sprakFra(req.locale)),
    bekreftelse: null,
  })
}

// POST /store/konto/varsler   { handling, ... }
// Én endring, lagret med en gang. Svaret er innstillingene etterpå. 403 når kontoen ikke har bevist adressen.
export async function POST(req: AuthenticatedMedusaRequest<Endring>, res: MedusaResponse) {
  await endreVarslerWorkflow(req.scope).run({
    input: {
      kunde_id: req.auth_context.actor_id,
      auth_identity_id: req.auth_context.auth_identity_id,
      endring: req.validatedBody,
      kilde: "konto",
      sprak: sprakFra(req.locale),
    },
  })
  const { abonnent } = await abonnentForKunde(req.scope, req.auth_context.actor_id, req.auth_context.auth_identity_id)
  res.json({ innstillinger: abonnent ? await lesInnstillinger(req.scope, abonnent) : null })
}

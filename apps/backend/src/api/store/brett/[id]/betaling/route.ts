import { AuthContext, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { avsender, lagGrense, svarForMange } from "../../../../../lib/grense"
import { stripeErTest } from "../../../../../lib/stripe"
import { startBetalingWorkflow } from "../../../../../workflows/betaling/start-betaling"
import { rettKodeneVedBehov } from "../../../../../workflows/brett/sett-antall-pa-brett"
import { betalingSkjema } from "../../../../../workflows/kasse/skjema"

// Høyst 30 forsøk per avsender og 15 per brett i timen (src/lib/grense.ts). En kunde som skriver feil kort noen
// ganger, trykker en gang per forsøk, og merker ingenting. Den som prøver stjålne kort mot en bondes konto, stoppes.
// Det samme kortet kan ellers prøves mange ganger på én betaling hos Stripe uten å spørre oss. Derfor kanselleres en
// betaling etter for mange avviste kort (payment_intent.payment_failed i src/workflows/kasse/stripe-hendelse.ts), og
// neste forsøk må hit.
const TIME = 60 * 60 * 1000
const perAvsender = lagGrense(30, TIME)
const perBrett = lagGrense(15, TIME)

// POST /store/brett/:id/betaling   { vilkar: true, belop_ore }
// Kunden betaler med kort. Brettet kontrolleres, og betalingen startes hos Stripe på bondens konto
// (src/workflows/betaling/start-betaling.ts). Svaret er det nettleseren trenger for Stripes kortfelt: client_secret,
// bondens konto, den publiserbare nøkkelen, og om det er testmodus. Kontoen, beløpet og andelen bestemmer serveren.
// belop_ore er summen kunden så. Stemmer den ikke lenger, er svaret 409 (feil.kasse.summenEndret). Er rabattkoden
// stoppet, rettes kodene først, så summen kassen viser etter 409, er den riktige.
export async function POST(
  req: MedusaRequest<z.infer<typeof betalingSkjema>> & { auth_context?: AuthContext },
  res: MedusaResponse
) {
  if (!perAvsender(avsender(req)) || !perBrett(req.params.id)) {
    return svarForMange(req, res, "feil.kasse.forMangeForsok")
  }
  await rettKodeneVedBehov(req.scope, req.params.id)
  const { result } = await startBetalingWorkflow(req.scope).run({
    input: {
      cart_id: req.params.id,
      kunde_id: req.auth_context?.actor_id || undefined,
      belop_ore: req.validatedBody.belop_ore,
    },
  })
  res.json({
    betaling: {
      client_secret: result.client_secret,
      konto: result.konto,
      belop_ore: result.belop_ore,
      nokkel: process.env.STRIPE_PUBLISHABLE_KEY ?? null,
      test: stripeErTest(),
    },
  })
}

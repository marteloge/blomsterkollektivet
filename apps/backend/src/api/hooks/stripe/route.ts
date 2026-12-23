import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type Stripe from "stripe"
import { stripe, stripeErPa } from "../../../lib/stripe"
import { taImotStripehendelse } from "../../../workflows/kasse/stripe-hendelse"

// POST /hooks/stripe
// Hendelsene fra Stripe, også fra bøndenes kontoer (Connect). Se src/workflows/kasse/stripe-hendelse.ts.
// Utenfor /store, for Stripe har ingen publishable key. Signaturen (Stripe-Signature) kontrolleres mot den rå bodyen,
// som middlewares.ts tar vare på, med STRIPE_WEBHOOK_SECRET. Uten gyldig signatur skjer ingenting.
// Medusas egen rute (/hooks/payment/...) brukes ikke: den fullfører handlekurven uten låsen på lageret.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const hemmelighet = process.env.STRIPE_WEBHOOK_SECRET
  const signatur = req.get("stripe-signature")
  if (!stripeErPa() || !hemmelighet || !signatur || !req.rawBody) {
    res.status(400).json({ ok: false })
    return
  }
  let hendelse: Stripe.Event
  try {
    hendelse = stripe().webhooks.constructEvent(req.rawBody, signatur, hemmelighet)
  } catch {
    res.status(400).json({ ok: false })
    return
  }
  try {
    await taImotStripehendelse(req.scope, hendelse)
  } catch (e) {
    // Stripe prøver igjen når svaret ikke er 2xx: låsen kom ikke, Stripe eller databasen svarte ikke
    // (src/workflows/kasse/stripe-hendelse.ts). Feilene fra en arbeidsflyt er kopier av feilen, ikke Error.
    const melding = e && typeof e === "object" && "message" in e ? String(e.message) : String(e)
    req.scope.resolve(ContainerRegistrationKeys.LOGGER).error(`Stripe: hendelsen ${hendelse.id} (${hendelse.type}) feilet: ${melding}`)
    res.status(500).json({ ok: false })
    return
  }
  res.json({ ok: true })
}

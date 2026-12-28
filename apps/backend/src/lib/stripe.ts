import { MedusaError } from "@medusajs/framework/utils"
import Stripe from "stripe"

// STRIPE: klienten, og det som er felles for alt som snakker med Stripe. Se docs/betaling-i-kassen.md.
//
// Bonden er selgeren. Hun har sin egen konto hos Stripe (Connect), og kundens betaling lages rett på den
// («direct charges»). Derfor har alle kall som gjelder en betaling, en refusjon eller en utbetaling, bondens
// konto som `stripeAccount`. Stripe trekker gebyret sitt fra henne, og andelen vår følger med betalingen.
//
// Nøkkelen står i STRIPE_API_KEY. Uten den er Stripe av, og kassen har bare den manuelle betalingen lokalt.

// Betalingsleverandøren i Medusa (src/modules/stripe-betaling). Navnet er pp_<identifier>_<id>.
export const STRIPE_BETALING = "pp_bk-stripe_kort"

// Kontoene til bøndene lages med Accounts v2, som krever en versjon i hodet på kallet.
export const STRIPE_VERSJON_V2 = "2026-12-16.endive"

export const stripeErPa = (env: NodeJS.ProcessEnv = process.env) => !!env.STRIPE_API_KEY

// Testnøkler flytter ingen penger. Kassen, kvitteringen og e-postene sier fra når butikken kjører med dem.
export const stripeErTest = (env: NodeJS.ProcessEnv = process.env) => !!env.STRIPE_API_KEY?.startsWith("sk_test_")

let klient: Stripe | null = null

export function stripe(): Stripe {
  const nokkel = process.env.STRIPE_API_KEY
  if (!nokkel) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "STRIPE_API_KEY mangler")
  }
  klient ??= new Stripe(nokkel, { maxNetworkRetries: 2, appInfo: { name: "Blomsterkollektivet" } })
  return klient
}

// Apple Pay og Google Pay vises bare i kassen på et domene som er registrert hos Stripe, og det må være https.
// Gir domenet butikken ligger på, eller null når den ikke kan registreres (http://localhost lokalt).
export function betalingsdomene(butikk: string) {
  try {
    const adresse = new URL(butikk)
    return adresse.protocol === "https:" ? adresse.hostname : null
  } catch {
    return null
  }
}

// Apple Pay og Google Pay er kort hos Stripe, med lommeboken i wallet.type. Kvitteringen sier navnet på lommeboken
// i stedet for kortet. Andre lommebøker (Link, Samsung Pay) vises som kortet de er.
const LOMMEBOKER: Record<string, string> = { apple_pay: "Apple Pay", google_pay: "Google Pay" }

export const lommeboknavn = (type: unknown) => (typeof type === "string" ? (LOMMEBOKER[type] ?? null) : null)

// Beløp i Medusa er kroner med desimaler. Stripe regner i øre.
export const tilOre = (kroner: number) => Math.round(kroner * 100)
export const fraOre = (ore: number) => ore / 100

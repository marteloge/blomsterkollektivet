import type { BigNumberInput } from "@medusajs/framework/types"
import { MathBN, MedusaError } from "@medusajs/framework/utils"
import { STRIPE_BETALING, tilOre } from "./stripe"
import { feil } from "./tekster"

// BONDEN BETALER TILBAKE en bestilling fra Bakrommet (src/workflows/ordre/refusjon.ts). Her regnes det bare, uten
// Medusa: hvilken betaling som kan betales tilbake, hvor mye, og hva en feil fra Stripe betyr for bonden.
//
// Betalingen ligger på bondens konto hos Stripe («direct charges»). Bare kortbetalinger gjennom leverandøren vår
// (pp_bk-stripe_kort) som er trukket, kan betales tilbake her. Alt regnes i hele øre.

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

// Betalingen slik query.graph gir den med feltene i REFUSJONSFELT.
type Rabetaling = {
  id: string
  provider_id?: string | null
  data?: Record<string, unknown> | null
  canceled_at?: unknown
  captures?: ({ amount?: unknown } | null)[] | null
  refunds?: ({ id?: string; amount?: unknown; idempotency_key?: string | null } | null)[] | null
}

export const REFUSJONSFELT = [
  "payment_collections.payments.id", "payment_collections.payments.provider_id", "payment_collections.payments.data",
  "payment_collections.payments.canceled_at", "payment_collections.payments.captures.amount",
  "payment_collections.payments.refunds.id", "payment_collections.payments.refunds.amount",
  "payment_collections.payments.refunds.idempotency_key",
]

export type Kortbetaling = {
  id: string
  // Betalingen hos Stripe (data.id, «pi_…»). Går aldri ut til bonden.
  stripe_id: string | null
  // Kontoen hos Stripe betalingen ligger på (data.konto).
  konto: string | null
  // Andelen vår (application_fee_amount). 0 for en bonde som ikke betaler andel: da er det ingen andel å få tilbake.
  avgift_ore: number
  trukket_ore: number
  refundert_ore: number
  // Refusjonene som alt er gjort, med nøkkelen de ble gjort med (null fra Medusa-admin).
  refusjoner: { id: string; ore: number; nokkel: string | null }[]
}

// Kortbetalingen på en ordre som er trukket, eller null. En ordre har én slik betaling: kassen lager én økt og trekker
// den (src/workflows/kasse/fullfor-brett.ts). Skulle det være flere, gjelder den første, både i listen og i ruten.
export function kortbetaling(o: Record<string, unknown>): Kortbetaling | null {
  const betalinger = ((o.payment_collections ?? []) as ({ payments?: (Rabetaling | null)[] | null } | null)[]).flatMap(
    (pc) => pc?.payments ?? []
  )
  for (const p of betalinger) {
    if (!p || p.provider_id !== STRIPE_BETALING || p.canceled_at) {
      continue
    }
    const trukket_ore = (p.captures ?? []).reduce((s, c) => s + tilOre(tall(c?.amount)), 0)
    if (trukket_ore <= 0) {
      continue
    }
    const refusjoner = (p.refunds ?? []).flatMap((r) =>
      r?.id ? [{ id: r.id, ore: tilOre(tall(r.amount)), nokkel: r.idempotency_key ?? null }] : []
    )
    const avgift = p.data?.avgift_ore
    return {
      id: p.id,
      stripe_id: typeof p.data?.id === "string" ? p.data.id : null,
      konto: typeof p.data?.konto === "string" ? p.data.konto : null,
      avgift_ore: typeof avgift === "number" ? avgift : 0,
      trukket_ore,
      refundert_ore: refusjoner.reduce((s, r) => s + r.ore, 0),
      refusjoner,
    }
  }
  return null
}

export type Refusjonsordre = {
  display_id?: unknown
  created_at?: unknown
  payment_collections?: unknown
  dropp?: { bonde?: { id: string } | null } | null
}

// Ordren bonden vil betale tilbake, og betalingen. Ordren må høre til et dropp hun eier og være fra de siste 13
// månedene (eldste), og betalingen må ligge på hennes konto hos Stripe. Ellers «fant ikke», som for en ordre som ikke
// finnes, så ingenting lekker om andres bestillinger. Er ordren hennes, men uten trukket kortbetaling, sier feilen det.
export function refunderbar(
  o: Refusjonsordre | null | undefined,
  bonde: { id: string; stripe_konto: string | null },
  eldste: Date
) {
  if (!o || !o.dropp?.bonde || o.dropp.bonde.id !== bonde.id || new Date(o.created_at as string) < eldste) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  const nummer = Number(o.display_id)
  const betaling = kortbetaling(o)
  if (betaling && (!bonde.stripe_konto || betaling.konto !== bonde.stripe_konto)) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  if (!betaling) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.ikkeKort", { nummer })
  }
  return { nummer, betaling }
}

// Beløpet som skal betales tilbake, i øre. Uten beløp: hele resten (trukket minus det som alt er betalt tilbake).
// Beløpet er i kroner, større enn 0, med høyst to desimaler, og ikke over resten.
export function refusjonsbelop(b: Pick<Kortbetaling, "trukket_ore" | "refundert_ore">, belop: number | null | undefined, nummer: number) {
  const rest = b.trukket_ore - b.refundert_ore
  if (rest <= 0) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.ingentingIgjen", { nummer })
  }
  if (belop === null || belop === undefined) {
    return rest
  }
  const ore = tilOre(belop)
  if (!Number.isFinite(belop) || ore <= 0 || Math.abs(belop * 100 - ore) > 1e-6) {
    throw feil(MedusaError.Types.INVALID_DATA, "skjema.refusjon.belop")
  }
  if (ore > rest) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.overResten", { nummer })
  }
  return ore
}

// Nøkkelen refusjonen føres med i Medusa (refund.idempotency_key), og som leverandøren sender til Stripe. Skjemaet
// lager en ny nøkkel hver gang det åpnes, og etter hver refusjon. Samme nøkkel er samme trykk: Medusa og Stripe gjør
// det bare én gang. Beløpet er ikke en del av nøkkelen, så samme nøkkel med et annet beløp blir avvist i stedet for å
// bli en refusjon til.
export const refusjonsnokkel = (nokkel: string) => `bakrommet-${nokkel}`

// Et tidligere forsøk med samme nøkkel, slik betalingsmodulen gir det (også de som feilet og er soft-slettet).
export type Refusjonsforsok = { amount?: unknown; status?: string | null }

// Beløpet for et trykk som er gjort før med samme nøkkel: det samme som sist, aldri et nytt. Ber skjemaet om et annet
// beløp med samme nøkkel, er det ikke samme trykk, og bonden må begynne på nytt.
export function belopForForsok(forsok: Refusjonsforsok, belop: number | null | undefined) {
  const ore = tilOre(tall(forsok.amount))
  if (belop !== null && belop !== undefined && tilOre(belop) !== ore) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "skjema.refusjon.nokkel")
  }
  return ore
}

// Stripe har betalt tilbake mer enn Medusa har ført: en refusjon gjort rett hos Stripe, eller et forsøk som gikk hos
// Stripe uten at vi fikk svaret. Da vet vi ikke hva som er igjen, og en ny refusjon kunne betalt tilbake to ganger.
export function kontrollerMotStripe(refundert_hos_stripe_ore: number, b: Pick<Kortbetaling, "refundert_ore">, nummer: number) {
  if (refundert_hos_stripe_ore > b.refundert_ore) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.ulikt", { nummer })
  }
}

// Koden på feilen når vi ikke vet om pengene gikk. Butikken beholder da nøkkelen og beløpet, så neste trykk er det
// samme trykket (apps/storefront/src/lib/bk/ordre.ts).
export const REFUSJON_USIKKER = "refusjon_usikker"
export const usikkerRefusjon = () =>
  Object.assign(feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.usikker"), { code: REFUSJON_USIKKER })

// Feilen fra Medusas refusjonsflyt, slik bonden skal se den. Stripes feil kommer fra leverandøren gjennom
// arbeidsflyten, som kopierer feltene (type, code), så de kjennes igjen også når de ikke lenger er Stripe-feil.
// Null: ingen kjent feil, og bonden får den generelle meldingen.
//
// Ingen av dem er Medusas CONFLICT (409): Medusas feilhåndtering bytter ut meldingen på den typen med sin egen
// engelske tekst, og da ville ikke bonden fått beskjeden om å trykke igjen med samme beløp.
export function refusjonsfeil(e: unknown) {
  const f = (e ?? {}) as { type?: unknown; code?: unknown; rawType?: unknown }
  const type = typeof f.type === "string" ? f.type : ""
  if (type === "StripeConnectionError" || type === "StripeAPIError" || f.rawType === "api_error") {
    // Vi vet ikke om Stripe gjorde det. Samme nøkkel igjen er trygt: Stripe svarer det samme, og Medusa fører det.
    return usikkerRefusjon()
  }
  if (type.startsWith("Stripe")) {
    switch (f.code) {
      case "balance_insufficient":
        return feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.saldo")
      case "charge_already_refunded":
        return feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.altRefundert")
      case "charge_disputed":
        return feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.tvist")
      default:
        return feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.avvist")
    }
  }
  // Medusa: en refusjon med samme nøkkel venter fortsatt på Stripe.
  if (type === MedusaError.Types.CONFLICT) {
    return feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.pagar")
  }
  // Medusa sa nei før noe ble sendt til Stripe (for eksempel mer enn det som er trukket).
  if (type === MedusaError.Types.INVALID_DATA || type === MedusaError.Types.NOT_ALLOWED || type === MedusaError.Types.NOT_FOUND) {
    return feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.gikkIkke")
  }
  return null
}

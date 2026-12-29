import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  PaymentSessionStatus as Oktstatus,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"
import {
  AbstractPaymentProvider,
  BigNumber,
  MedusaError,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"
import type Stripe from "stripe"
import { stripe, tilOre } from "../../lib/stripe"

// KORTBETALING MED STRIPE (pp_bk-stripe_kort). Se docs/betaling-i-kassen.md og src/lib/stripe.ts.
//
// Bonden er selgeren. Betalingen lages på hennes egen konto hos Stripe («direct charges»), så hvert kall har kontoen
// hennes som stripeAccount. Andelen vår er application_fee_amount. Stripe trekker gebyret sitt fra bonden.
// Kortet reserveres i nettleseren (capture_method=manual gir status requires_capture), kassen lager ordren, og
// trekker rett etterpå (src/workflows/kasse/fullfor-brett.ts).
//
// Kontoen, andelen og metadata kommer fra serveren (src/workflows/betaling/start-betaling.ts). Medusas egen rute for
// betalingsøkter er sperret for denne leverandøren (src/api/middlewares.ts), og betalingen kontrolleres mot
// handlekurven, regnet på nytt, før ordren lages (kontrollerKasse i src/lib/kasse.ts).
//
// data på økten og betalingen er avtalen med resten av koden:
//   { id: "pi_…", konto: "acct_…", client_secret, status, livemode, avgift_ore,
//     kort: { merke, siste4, lommebok } | null }
// lommebok er Stripes wallet.type («apple_pay», «google_pay»), eller null for et kort som er tastet inn.
//
// Endres beløpet på handlekurven, sletter Medusa økten, og betalingen hos Stripe kanselleres (deletePayment). En
// betaling kan aldri få nytt beløp eller ny andel: updatePayment nekter. Medusas webhook (/hooks/payment) brukes ikke.
// Hendelsene fra Stripe kommer til /hooks/stripe.

export type Kortdata = {
  id: string
  konto: string
  client_secret: string | null
  status: Stripe.PaymentIntent.Status
  livemode: boolean
  avgift_ore: number
  kort: { merke: string; siste4: string; lommebok: string | null } | null
}

// Det start-betaling sender med når økten lages.
type Startdata = { konto?: unknown; avgift_ore?: unknown; metadata?: unknown }

const KAN_KANSELLERES: Stripe.PaymentIntent.Status[] = [
  "requires_payment_method",
  "requires_confirmation",
  "requires_action",
  "requires_capture",
  "processing",
]

export function tilKortdata(pi: Stripe.PaymentIntent, konto: string): Kortdata {
  const kort = typeof pi.latest_charge === "object" ? pi.latest_charge?.payment_method_details?.card : null
  return {
    id: pi.id,
    konto,
    client_secret: pi.client_secret,
    status: pi.status,
    livemode: pi.livemode,
    avgift_ore: pi.application_fee_amount ?? 0,
    kort: kort ? { merke: kort.brand ?? "", siste4: kort.last4 ?? "", lommebok: kort.wallet?.type ?? null } : null,
  }
}

// Det Stripe får når en betaling refunderes. Andelen vår går tilbake i samme forhold som beløpet
// (refund_application_fee), men bare når betalingen har en andel: for en betaling uten andel (bonden er fritatt,
// uten_andel på abonnementet) avviser Stripe hele refusjonen når feltet er med. Målt i sandkassen 2026-12-29.
export function refusjonsvalg(data: unknown, belop_ore: number): Stripe.RefundCreateParams {
  const { id, avgift_ore } = (data ?? {}) as Partial<Kortdata>
  return { payment_intent: id, amount: belop_ore, ...(avgift_ore === 0 ? {} : { refund_application_fee: true }) }
}

export function oktstatus(status: Stripe.PaymentIntent.Status): Oktstatus {
  switch (status) {
    case "requires_capture":
      return PaymentSessionStatus.AUTHORIZED
    case "succeeded":
      return PaymentSessionStatus.CAPTURED
    case "processing":
      return PaymentSessionStatus.PENDING
    case "canceled":
      return PaymentSessionStatus.CANCELED
    default:
      return PaymentSessionStatus.REQUIRES_MORE
  }
}

const ugyldig = (melding: string) => new MedusaError(MedusaError.Types.INVALID_DATA, melding)

// id-en og kontoen fra data på økten eller betalingen.
function referanse(data: Record<string, unknown> | undefined) {
  const id = data?.id
  const konto = data?.konto
  if (typeof id !== "string" || !id.startsWith("pi_") || typeof konto !== "string" || !konto.startsWith("acct_")) {
    throw ugyldig("Betalingen mangler id eller konto hos Stripe")
  }
  return { id, konto }
}

class StripeBetaling extends AbstractPaymentProvider {
  static identifier = "bk-stripe"

  // Nøkkelen leses av stripe() i src/lib/stripe.ts. Leverandøren har ingen egne valg.
  constructor(cradle: Record<string, unknown>, valg: Record<string, unknown> = {}) {
    super(cradle, valg)
  }

  private async hent(data: Record<string, unknown> | undefined) {
    const { id, konto } = referanse(data)
    const pi = await stripe().paymentIntents.retrieve(id, { expand: ["latest_charge"] }, { stripeAccount: konto })
    return { pi, konto }
  }

  async initiatePayment({ data, amount, currency_code, context }: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const inn = (data ?? {}) as Startdata
    const konto = inn.konto
    const avgift = inn.avgift_ore
    const belop = tilOre(new BigNumber(amount).numeric)
    if (typeof konto !== "string" || !konto.startsWith("acct_")) {
      throw ugyldig("Kortbetalingen mangler bondens konto")
    }
    if (typeof avgift !== "number" || !Number.isInteger(avgift) || avgift < 0 || avgift > belop) {
      throw ugyldig("Kortbetalingen mangler andelen")
    }
    if (currency_code.toLowerCase() !== "nok" || belop <= 0) {
      throw ugyldig("Kortbetalingen må være i kroner og over 0")
    }
    const metadata = Object.fromEntries(
      Object.entries((inn.metadata ?? {}) as Record<string, unknown>).flatMap(([k, v]) =>
        v === null || v === undefined || v === "" ? [] : [[k, String(v)]]
      )
    )
    const pi = await stripe().paymentIntents.create(
      {
        amount: belop,
        currency: "nok",
        capture_method: "manual",
        // Bare kort. Apple Pay og Google Pay er kort hos Stripe, og er med. Kortfeltet i butikken sier det samme
        // (allowedPaymentMethodTypes i kortbetaling.tsx): stemmer ikke de to, nekter Stripe å bekrefte betalingen.
        allowed_payment_method_types: ["card"],
        application_fee_amount: avgift,
        metadata: { ...metadata, session_id: String(data?.session_id ?? "") },
      },
      { stripeAccount: konto, idempotencyKey: context?.idempotency_key }
    )
    return { id: pi.id, data: tilKortdata(pi, konto), status: oktstatus(pi.status) }
  }

  // Beløpet og andelen står fast. Endres handlekurven, lager kassen en ny betaling (Medusa sletter den gamle økten).
  async updatePayment({ data, amount }: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const { pi, konto } = await this.hent(data)
    if (pi.amount !== tilOre(new BigNumber(amount).numeric)) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Beløpet på en kortbetaling kan ikke endres")
    }
    return { data: tilKortdata(pi, konto), status: oktstatus(pi.status) }
  }

  // Godkjent når kortet er reservert hos Stripe (requires_capture). Medusa lager da betalingen.
  async authorizePayment({ data }: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const { pi, konto } = await this.hent(data)
    return { data: tilKortdata(pi, konto), status: oktstatus(pi.status) }
  }

  // Trekker det reserverte beløpet. Er det alt trukket, skjer ingenting.
  async capturePayment({ data }: CapturePaymentInput): Promise<CapturePaymentOutput> {
    const { pi, konto } = await this.hent(data)
    if (pi.status === "succeeded") {
      return { data: tilKortdata(pi, konto) }
    }
    const trukket = await stripe().paymentIntents.capture(
      pi.id,
      { expand: ["latest_charge"] },
      { stripeAccount: konto, idempotencyKey: `trekk-${pi.id}` }
    )
    return { data: tilKortdata(trukket, konto) }
  }

  // Slipper reservasjonen. En betaling som er trukket eller alt kansellert, blir som den er.
  async cancelPayment({ data }: CancelPaymentInput): Promise<CancelPaymentOutput> {
    const { pi, konto } = await this.hent(data)
    if (!KAN_KANSELLERES.includes(pi.status)) {
      return { data: tilKortdata(pi, konto) }
    }
    const kansellert = await stripe().paymentIntents.cancel(pi.id, undefined, { stripeAccount: konto })
    return { data: tilKortdata(kansellert, konto) }
  }

  // Økten slettes når handlekurven endres eller en ny betaling startes. Den gamle betalingen hos Stripe kanselleres,
  // så den aldri kan bekreftes med feil beløp eller feil andel.
  async deletePayment({ data }: DeletePaymentInput): Promise<DeletePaymentOutput> {
    if (typeof data?.id !== "string") {
      return { data: data ?? {} }
    }
    return this.cancelPayment({ data })
  }

  // Refusjon, hel eller delvis. Pengene trekkes fra bondens saldo, og andelen vår går tilbake i samme forhold
  // (refusjonsvalg). Stripes gebyr kommer ikke tilbake.
  async refundPayment({ data, amount, context }: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const { konto } = referanse(data)
    await stripe().refunds.create(refusjonsvalg(data, tilOre(new BigNumber(amount).numeric)), {
      stripeAccount: konto,
      idempotencyKey: context?.idempotency_key ? `refusjon-${context.idempotency_key}` : undefined,
    })
    // Pengene er betalt tilbake. Får vi ikke lest betalingen etterpå, står dataene som de var: en feil her ville fått
    // Medusa til å føre refusjonen som mislykket, og bonden kunne betalt tilbake en gang til.
    try {
      const { pi } = await this.hent(data)
      return { data: tilKortdata(pi, konto) }
    } catch {
      return { data: data ?? {} }
    }
  }

  async retrievePayment({ data }: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    const { pi, konto } = await this.hent(data)
    return { data: tilKortdata(pi, konto) }
  }

  async getPaymentStatus({ data }: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const { pi, konto } = await this.hent(data)
    return { data: tilKortdata(pi, konto), status: oktstatus(pi.status) }
  }

  // Medusas egen webhook-vei (/hooks/payment) brukes ikke: den fullfører handlekurven uten låsen på lageret.
  async getWebhookActionAndData(): Promise<WebhookActionResult> {
    return { action: PaymentActions.NOT_SUPPORTED }
  }
}

export default StripeBetaling

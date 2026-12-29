/// <reference types="jest" />
import { errorHandler } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import Stripe from "stripe"
import { refusjonSkjema } from "../../workflows/ordre/refusjon"
import {
  belopForForsok,
  kontrollerMotStripe,
  kortbetaling,
  refunderbar,
  refusjonsbelop,
  refusjonsfeil,
  refusjonsnokkel,
  usikkerRefusjon,
} from "../refusjon"
import { STRIPE_BETALING } from "../stripe"

// Bonden betaler tilbake en bestilling (src/workflows/ordre/refusjon.ts). En ordre på 210 kr, betalt med kort på
// kontoen til bonde_1 og trukket.

const ELDSTE = new Date("2026-01-01T00:00:00Z")
const BONDE = { id: "bonde_1", stripe_konto: "acct_1" }

const ordre = (betaling: Record<string, unknown> | null, overstyr: Record<string, unknown> = {}) => ({
  display_id: 42,
  created_at: "2026-12-01T10:00:00Z",
  dropp: { bonde: { id: "bonde_1" } },
  payment_collections: [{ payments: betaling ? [betaling] : [] }],
  ...overstyr,
})

const trukket = (refusjoner: { amount: number; idempotency_key?: string }[] = []) => ({
  id: "pay_1",
  provider_id: STRIPE_BETALING,
  data: { id: "pi_1", konto: "acct_1", avgift_ore: 444 },
  canceled_at: null,
  captures: [{ amount: 210 }],
  refunds: refusjoner.map((r, i) => ({ id: `ref_${i}`, amount: r.amount, idempotency_key: r.idempotency_key ?? null })),
})

const typeAv = (f: () => unknown) => {
  try {
    f()
  } catch (e) {
    return { type: (e as MedusaError).type, tekster: (e as { tekster?: unknown }).tekster }
  }
  throw new Error("kastet ikke")
}

describe("refunderbar", () => {
  it("gir betalingen for bondens egen kortbetalte ordre", () => {
    const { nummer, betaling } = refunderbar(ordre(trukket()), BONDE, ELDSTE)
    expect(nummer).toBe(42)
    expect(betaling).toMatchObject({ id: "pay_1", trukket_ore: 21000, refundert_ore: 0, avgift_ore: 444 })
  })

  it("sier «fant ikke» til en annen bonde, også om ordren ikke er betalt med kort", () => {
    const annen = { id: "bonde_2", stripe_konto: "acct_2" }
    for (const o of [ordre(trukket()), ordre(null)]) {
      expect(typeAv(() => refunderbar(o, annen, ELDSTE))).toEqual({
        type: MedusaError.Types.NOT_FOUND,
        tekster: [{ nokkel: "feil.kasse.fantIkkeBestillingen", verdier: undefined }],
      })
    }
  })

  it("sier «fant ikke» når betalingen ligger på en annen konto enn bondens", () => {
    expect(typeAv(() => refunderbar(ordre(trukket()), { id: "bonde_1", stripe_konto: "acct_9" }, ELDSTE)).type).toBe(
      MedusaError.Types.NOT_FOUND
    )
    expect(typeAv(() => refunderbar(ordre(trukket()), { id: "bonde_1", stripe_konto: null }, ELDSTE)).type).toBe(
      MedusaError.Types.NOT_FOUND
    )
  })

  it("sier «fant ikke» om en ordre som ikke finnes, eller er eldre enn 13 måneder", () => {
    expect(typeAv(() => refunderbar(undefined, BONDE, ELDSTE)).type).toBe(MedusaError.Types.NOT_FOUND)
    expect(typeAv(() => refunderbar(ordre(trukket(), { created_at: "2025-06-01T00:00:00Z" }), BONDE, ELDSTE)).type).toBe(
      MedusaError.Types.NOT_FOUND
    )
  })

  it("avviser bondens ordre uten trukket kortbetaling", () => {
    const ikkeTrukket = { ...trukket(), captures: [] }
    const kansellert = { ...trukket(), canceled_at: "2026-12-02T00:00:00Z" }
    const manuell = { ...trukket(), provider_id: "pp_system_default" }
    for (const b of [null, ikkeTrukket, kansellert, manuell]) {
      expect(typeAv(() => refunderbar(ordre(b), BONDE, ELDSTE))).toEqual({
        type: MedusaError.Types.NOT_ALLOWED,
        tekster: [{ nokkel: "feil.refusjon.ikkeKort", verdier: { nummer: 42 } }],
      })
    }
  })
})

describe("refusjonsbelop", () => {
  const b = { trukket_ore: 21000, refundert_ore: 0 }

  it("er hele resten uten beløp", () => {
    expect(refusjonsbelop(b, undefined, 42)).toBe(21000)
    expect(refusjonsbelop({ trukket_ore: 21000, refundert_ore: 3700 }, null, 42)).toBe(17300)
  })

  it("regner kroner om til hele øre uten avrunding", () => {
    expect(refusjonsbelop(b, 0.1 + 0.2, 42)).toBe(30)
    expect(refusjonsbelop(b, 19.99, 42)).toBe(1999)
    expect(refusjonsbelop(b, 210, 42)).toBe(21000)
  })

  it("avviser 0, negativt og mer enn to desimaler", () => {
    for (const belop of [0, -5, -0.01, 0.001, 12.345]) {
      expect(typeAv(() => refusjonsbelop(b, belop, 42)).type).toBe(MedusaError.Types.INVALID_DATA)
    }
  })

  it("avviser mer enn resten", () => {
    expect(typeAv(() => refusjonsbelop(b, 210.01, 42))).toEqual({
      type: MedusaError.Types.NOT_ALLOWED,
      tekster: [{ nokkel: "feil.refusjon.overResten", verdier: { nummer: 42 } }],
    })
  })

  it("delvis refusjon to ganger summerer riktig og stopper på resten", () => {
    // Første: 37 kr. Andre: 150 kr. Resten er da 23 kr, og 23,01 er for mye.
    const forste = refusjonsbelop(kortbetaling(ordre(trukket()))!, 37, 42)
    expect(forste).toBe(3700)
    const etterForste = kortbetaling(ordre(trukket([{ amount: 37 }])))!
    expect(etterForste.refundert_ore).toBe(3700)
    const andre = refusjonsbelop(etterForste, 150, 42)
    expect(andre).toBe(15000)
    const etterAndre = kortbetaling(ordre(trukket([{ amount: 37 }, { amount: 150 }])))!
    expect(etterAndre.refundert_ore).toBe(18700)
    expect(typeAv(() => refusjonsbelop(etterAndre, 23.01, 42)).type).toBe(MedusaError.Types.NOT_ALLOWED)
    expect(refusjonsbelop(etterAndre, undefined, 42)).toBe(2300)
    const alt = kortbetaling(ordre(trukket([{ amount: 37 }, { amount: 150 }, { amount: 23 }])))!
    expect(typeAv(() => refusjonsbelop(alt, undefined, 42))).toEqual({
      type: MedusaError.Types.NOT_ALLOWED,
      tekster: [{ nokkel: "feil.refusjon.ingentingIgjen", verdier: { nummer: 42 } }],
    })
  })

  it("regner med refusjoner gjort fra Medusa-admin", () => {
    const fraAdmin = kortbetaling(ordre(trukket([{ amount: 100.5 }])))!
    expect(fraAdmin.refusjoner).toEqual([{ id: "ref_0", ore: 10050, nokkel: null }])
    expect(refusjonsbelop(fraAdmin, undefined, 42)).toBe(10950)
  })
})

describe("refusjonsnokkel", () => {
  it("følger trykket, ikke beløpet, og kan ikke forveksles med en refusjon fra Medusa-admin", () => {
    expect(refusjonsnokkel("abc12345")).toBe("bakrommet-abc12345")
    expect(refusjonsnokkel("abc12345")).not.toBe(refusjonsnokkel("abc12346"))
  })
})

// Samme nøkkel er samme trykk. Beløpet er det som ble forsøkt sist, også når forsøket feilet og resten er en annen nå.
describe("belopForForsok", () => {
  it("bruker beløpet fra forsøket når skjemaet ber om det samme, eller om hele resten", () => {
    expect(belopForForsok({ amount: 37, status: "failed" }, 37)).toBe(3700)
    expect(belopForForsok({ amount: 429.35, status: "pending" }, null)).toBe(42935)
    expect(belopForForsok({ amount: 37, status: "succeeded" }, undefined)).toBe(3700)
  })

  it("nekter et annet beløp med samme nøkkel", () => {
    expect(typeAv(() => belopForForsok({ amount: 37, status: "failed" }, 38))).toEqual({
      type: MedusaError.Types.NOT_ALLOWED,
      tekster: [{ nokkel: "skjema.refusjon.nokkel", verdier: undefined }],
    })
  })
})

describe("kontrollerMotStripe", () => {
  it("slipper gjennom når Stripe og Medusa er enige, eller Medusa har en refusjon som venter på Stripe", () => {
    expect(() => kontrollerMotStripe(3700, { refundert_ore: 3700 }, 42)).not.toThrow()
    expect(() => kontrollerMotStripe(0, { refundert_ore: 3700 }, 42)).not.toThrow()
  })

  it("stopper en ny refusjon når Stripe har betalt tilbake mer enn Medusa har ført", () => {
    expect(typeAv(() => kontrollerMotStripe(3700, { refundert_ore: 0 }, 42))).toEqual({
      type: MedusaError.Types.NOT_ALLOWED,
      tekster: [{ nokkel: "feil.refusjon.ulikt", verdier: { nummer: 42 } }],
    })
  })
})

describe("refusjonSkjema", () => {
  const nokkel = "6f1c2a9e-1b2c-4d5e-8f90-123456789abc"

  it("tar beløp i kroner, eller ingen beløp", () => {
    expect(refusjonSkjema.parse({ belop: 37.5, nokkel })).toEqual({ belop: 37.5, nokkel })
    expect(refusjonSkjema.parse({ nokkel }).belop).toBeUndefined()
  })

  it("avviser 0, negativt og mer enn to desimaler", () => {
    for (const belop of [0, -1, 1.005]) {
      expect(refusjonSkjema.safeParse({ belop, nokkel }).success).toBe(false)
    }
  })

  it("krever nøkkelen fra skjemaet", () => {
    expect(refusjonSkjema.safeParse({ belop: 10 }).success).toBe(false)
    expect(refusjonSkjema.safeParse({ belop: 10, nokkel: "kort" }).success).toBe(false)
  })
})

describe("refusjonsfeil", () => {
  // Arbeidsflyten gir feilen videre som en kopi med feltene (serializeError), ikke som Stripe-feilen selv.
  const kopi = (e: Error) => Object.fromEntries(Object.getOwnPropertyNames(e).map((k) => [k, (e as never)[k]]))
  const nokkel = (e: unknown) => (refusjonsfeil(e) as { tekster?: { nokkel: string }[] } | null)?.tekster?.[0].nokkel

  it("sier fra om for lav saldo hos Stripe", () => {
    const e = new Stripe.errors.StripeInvalidRequestError({ message: "Insufficient funds", code: "balance_insufficient", type: "invalid_request_error" })
    expect(nokkel(e)).toBe("feil.refusjon.saldo")
    expect(nokkel(kopi(e))).toBe("feil.refusjon.saldo")
    expect(refusjonsfeil(kopi(e))!.type).toBe(MedusaError.Types.NOT_ALLOWED)
  })

  it("skiller et nei fra Stripe fra et svar som ikke kom", () => {
    const nei = new Stripe.errors.StripeInvalidRequestError({ message: "nei", code: "something_else", type: "invalid_request_error" })
    expect(nokkel(kopi(nei))).toBe("feil.refusjon.avvist")
    const borte = new Stripe.errors.StripeConnectionError({ message: "timeout", type: "api_error" })
    expect(nokkel(kopi(borte))).toBe("feil.refusjon.usikker")
    expect(refusjonsfeil(kopi(borte))).toMatchObject({ type: MedusaError.Types.NOT_ALLOWED, code: "refusjon_usikker" })
  })

  it("regner et nei fra Medusa som et sikkert nei, og en refusjon som pågår som det", () => {
    expect(nokkel({ message: "You cannot refund more than what is captured", type: MedusaError.Types.INVALID_DATA })).toBe("feil.refusjon.gikkIkke")
    expect(nokkel({ message: "still in progress", type: MedusaError.Types.CONFLICT })).toBe("feil.refusjon.pagar")
    expect(refusjonsfeil({ type: MedusaError.Types.CONFLICT })).not.toHaveProperty("code", "refusjon_usikker")
  })

  it("gir null for feil den ikke kjenner, så de blir usikre", () => {
    expect(refusjonsfeil({ message: "databasen svarte ikke", type: MedusaError.Types.DB_ERROR })).toBeNull()
    expect(refusjonsfeil(undefined)).toBeNull()
  })

  // Medusas feilhåndtering bytter ut meldingen på 409 med sin egen engelske. Beskjeden om å prøve igjen med samme
  // beløp må komme fram til bonden, med koden butikken kjenner den usikre refusjonen på.
  it("kommer fram til bonden med meldingen og koden når vi ikke vet om pengene gikk", () => {
    const ut = { status: 0, kropp: null as { code?: string; message?: string } | null }
    const res = {
      status(s: number) {
        ut.status = s
        return res
      },
      json(k: { code?: string; message?: string }) {
        ut.kropp = k
      },
    }
    const logg = { info() {}, error() {} }
    errorHandler()(usikkerRefusjon() as never, { scope: { resolve: () => logg } } as never, res as never, () => {})
    expect(ut.status).toBe(400)
    expect(ut.kropp).toMatchObject({ code: "refusjon_usikker", message: expect.stringContaining("Beløpet står fast") })
  })
})

/// <reference types="jest" />
import { type Raordre, statusFor } from "../ordre"

// Statusen bonden og kunden ser. Medusa lar betalingen stå som «completed» når alt er betalt tilbake, så en bestilling
// som er betalt helt tilbake, må kjennes igjen på beløpene. Ellers blir den stående i pakkelisten som «betalt».

const ordre = (betaling: object, mer: object = {}) =>
  ({ id: "order_1", status: "pending", payment_collections: [betaling], fulfillments: [], ...mer }) as unknown as Raordre

describe("statusFor", () => {
  it("er refundert når alt som er trukket, er betalt tilbake", () => {
    expect(statusFor(ordre({ status: "completed", captured_amount: 529.35, refunded_amount: 529.35 }))).toBe("refundert")
    // To refusjoner som til sammen er alt: 100 og 429,35.
    expect(statusFor(ordre({ status: "completed", captured_amount: 529.35, refunded_amount: 100 + 429.35 }))).toBe("refundert")
  })

  it("er fortsatt betalt når bare en del er betalt tilbake", () => {
    expect(statusFor(ordre({ status: "completed", captured_amount: 529.35, refunded_amount: 100 }))).toBe("betalt")
    expect(statusFor(ordre({ status: "completed", captured_amount: 529.35, refunded_amount: 529.34 }))).toBe("betalt")
  })

  it("er betalt uten refusjon, også når beløpene mangler eller ingenting er trukket", () => {
    expect(statusFor(ordre({ status: "completed", captured_amount: 210, refunded_amount: 0 }))).toBe("betalt")
    expect(statusFor(ordre({ status: "completed" }))).toBe("betalt")
    expect(statusFor(ordre({ status: "authorized", captured_amount: 0, refunded_amount: 0 }))).toBe("betalt")
  })

  it("holder en delvis tilbakebetalt bestilling som pakket eller sendt", () => {
    const delvis = { status: "completed", captured_amount: 210, refunded_amount: 37 }
    expect(statusFor(ordre(delvis, { fulfillments: [{ id: "ful_1" }] }))).toBe("pakket")
    expect(statusFor(ordre(delvis, { fulfillments: [{ id: "ful_1", shipped_at: "2027-04-15T08:00:00Z" }] }))).toBe("sendt")
  })

  it("er refundert når ordren er avbestilt, som før", () => {
    expect(statusFor(ordre({ status: "canceled" }))).toBe("refundert")
    expect(statusFor(ordre({ status: "completed", captured_amount: 210, refunded_amount: 0 }, { status: "canceled" }))).toBe("refundert")
  })
})

/// <reference types="jest" />
import type Stripe from "stripe"
import { tilKortdata } from "../../modules/stripe-betaling/service"
import { betalingsdomene, lommeboknavn } from "../stripe"

// En betaling slik Stripe gir den, med kortet og lommeboken det lå i.
const betaling = (kort: object | null) =>
  ({
    id: "pi_1",
    client_secret: null,
    status: "succeeded",
    livemode: false,
    application_fee_amount: 900,
    latest_charge: kort ? { payment_method_details: { card: kort } } : "ch_1",
  }) as unknown as Stripe.PaymentIntent

describe("tilKortdata", () => {
  it("tar med lommeboken når kortet lå i Apple Pay", () => {
    const data = tilKortdata(betaling({ brand: "visa", last4: "4242", wallet: { type: "apple_pay" } }), "acct_1")
    expect(data.kort).toEqual({ merke: "visa", siste4: "4242", lommebok: "apple_pay" })
  })

  it("har ingen lommebok for et kort som er tastet inn", () => {
    const data = tilKortdata(betaling({ brand: "visa", last4: "4242", wallet: null }), "acct_1")
    expect(data.kort).toEqual({ merke: "visa", siste4: "4242", lommebok: null })
  })
})

describe("betalingsdomene", () => {
  it("gir domenet til en butikk på https, uten sti og port", () => {
    expect(betalingsdomene("https://blomsterkollektivet.no")).toBe("blomsterkollektivet.no")
    expect(betalingsdomene("https://blomsterkollektivet.no:8443/kasse")).toBe("blomsterkollektivet.no")
  })

  // Stripe tar ikke et domene uten https, og butikken lokalt skal aldri havne på en bondes konto.
  it("gir ingenting for butikken lokalt eller en adresse som ikke kan leses", () => {
    expect(betalingsdomene("http://localhost:8000")).toBeNull()
    expect(betalingsdomene("blomsterkollektivet.no")).toBeNull()
    expect(betalingsdomene("")).toBeNull()
  })
})

describe("lommeboknavn", () => {
  it("gir navnet kunden kjenner", () => {
    expect(lommeboknavn("apple_pay")).toBe("Apple Pay")
    expect(lommeboknavn("google_pay")).toBe("Google Pay")
  })

  // En lommebok vi ikke har navn på, og betalinger fra før feltet fantes, vises som kortet de er.
  it("gir ingenting for andre lommebøker og for et kort som er tastet inn", () => {
    expect(lommeboknavn("samsung_pay")).toBeNull()
    expect(lommeboknavn(null)).toBeNull()
    expect(lommeboknavn(undefined)).toBeNull()
  })
})

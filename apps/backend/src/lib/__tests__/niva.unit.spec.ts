/// <reference types="jest" />
// Lenkene trenger Medusas lenkemodul, som ikke er lastet i enhetstestene. andelOre bruker dem ikke.
jest.mock("../../links/droppvare-produkt", () => ({ __esModule: true, default: { entryPoint: "droppvare_product" } }))
import { andelOre } from "../kasse"
import { andeler, nivaInfo, type Abonnementsrad } from "../niva"

// Andelen vi tar av en bonde: tallene på raden hennes, Gratis når nivået er gått ut, og ingenting når administrator
// har fritatt henne («Ingen andel»). Det er tallet kassen sender til Stripe som andelen vår.

const na = new Date("2027-06-01T12:00:00Z")
const rad = (felter: Partial<Abonnementsrad>): Abonnementsrad => ({
  niva: "gratis",
  provetid_til: null,
  gyldig_til: null,
  andel_dropp: 4,
  andel_plass: 4,
  fast_avgift_dropp: 200,
  ...felter,
})
const INGEN = { andel_dropp: 0, andel_plass: 0, fast_avgift_dropp: 0 }

describe("andeler", () => {
  it("følger nivået når bonden ikke er fritatt", () => {
    expect(andeler(null, na)).toEqual({ andel_dropp: 4, andel_plass: 4, fast_avgift_dropp: 200 })
    expect(andeler(rad({ niva: "pro", andel_dropp: 3, andel_plass: 3, fast_avgift_dropp: 0 }), na).andel_dropp).toBe(3)
    expect(andeler(rad({ uten_andel: false }), na).andel_dropp).toBe(4)
  })

  it("er 0 % og 0 kr for en bonde som er fritatt, på alle nivåer", () => {
    expect(andeler(rad({ uten_andel: true }), na)).toEqual(INGEN)
    expect(andeler(rad({ niva: "premium", andel_dropp: 2, andel_plass: 2, fast_avgift_dropp: 0, uten_andel: true }), na)).toEqual(INGEN)
  })

  it("er fortsatt 0 når nivået til en fritatt bonde er gått ut", () => {
    const utlopt = rad({ niva: "pro", gyldig_til: "2027-01-31T22:59:59Z", andel_dropp: 3, andel_plass: 3, fast_avgift_dropp: 0 })
    expect(andeler(utlopt, na).andel_dropp).toBe(4)
    expect(andeler({ ...utlopt, uten_andel: true }, na)).toEqual(INGEN)
  })

  it("gir 0 øre i andel til Stripe for en bestilling hos en fritatt bonde", () => {
    expect(andelOre(1012.5, andeler(rad({ uten_andel: true }), na).andel_dropp)).toBe(0)
    expect(andelOre(1012.5, andeler(rad({}), na).andel_dropp)).toBe(4050)
  })
})

describe("nivaInfo", () => {
  it("sier fra om fritaket, så bonden og administrator ser det", () => {
    expect(nivaInfo(rad({ uten_andel: true }), na)).toMatchObject({ uten_andel: true, andeler: INGEN })
    expect(nivaInfo(null, na).uten_andel).toBe(false)
  })
})

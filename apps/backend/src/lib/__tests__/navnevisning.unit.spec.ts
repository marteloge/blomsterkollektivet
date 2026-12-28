/// <reference types="jest" />
import { visFarge, visNavn } from "../navnevisning"

// Hvilket arts- eller slektsnavn og hvilken farge kunden ser på sitt språk (src/lib/navnevisning.ts). navn er det
// Query ga: oversettelsen når den finnes, ellers det norske.

const NORSK = { norsk: true, oversatt: false }
const OVERSATT = { norsk: false, oversatt: true }
const MANGLER = { norsk: false, oversatt: false }

describe("visNavn", () => {
  it("på norsk står det norske navnet", () => {
    expect(visNavn("Sørgeskabiosa", "Scabiosa atropurpurea", NORSK)).toEqual({
      navn: "Sørgeskabiosa",
      navn_latinsk: false,
    })
  })

  it("på norsk står det latinske når arten ikke har noe norsk navn", () => {
    expect(visNavn(null, "Scabiosa atropurpurea", NORSK)).toEqual({ navn: "Scabiosa atropurpurea", navn_latinsk: true })
  })

  it("en slekt som heter det samme som det latinske navnet, er latinsk også på norsk", () => {
    expect(visNavn("Scabiosa", "Scabiosa", NORSK)).toEqual({ navn: "Scabiosa", navn_latinsk: true })
  })

  it("oversatt: oversettelsen står", () => {
    expect(visNavn("Purpurvädd", "Scabiosa atropurpurea", OVERSATT)).toEqual({ navn: "Purpurvädd", navn_latinsk: false })
  })

  it("ikke oversatt: det latinske navnet står i stedet for det norske", () => {
    expect(visNavn("Sørgeskabiosa", "Scabiosa atropurpurea", MANGLER)).toEqual({
      navn: "Scabiosa atropurpurea",
      navn_latinsk: true,
    })
  })

  it("en oversettelse som er lik det norske navnet, står likevel", () => {
    expect(visNavn("Kornblomst", "Centaurea cyanus", OVERSATT)).toEqual({ navn: "Kornblomst", navn_latinsk: false })
  })

  it("tomt latinsk navn: det norske står, også uten oversettelse", () => {
    expect(visNavn("Sørgeskabiosa", "", MANGLER)).toEqual({ navn: "Sørgeskabiosa", navn_latinsk: false })
    expect(visNavn("Sørgeskabiosa", "  ", MANGLER)).toEqual({ navn: "Sørgeskabiosa", navn_latinsk: false })
  })
})

describe("visFarge", () => {
  it("på norsk og når den er oversatt, står fargen", () => {
    expect(visFarge("rosa og hvit", NORSK)).toBe("rosa og hvit")
    expect(visFarge("rosa och vit", OVERSATT)).toBe("rosa och vit")
  })

  it("ikke oversatt: null, så butikken viser fargegruppene", () => {
    expect(visFarge("rosa og hvit", MANGLER)).toBeNull()
  })
})

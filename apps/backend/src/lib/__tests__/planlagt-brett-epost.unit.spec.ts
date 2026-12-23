/// <reference types="jest" />
import { brettepost } from "../epost/planlagt-brett"

// E-posten «<dropp> har åpnet, brettet ditt venter». Har droppet to bønder, skal begge stå.

const felles = {
  sprak: "nb",
  dropp: { navn: "Scoop", frist_at: null },
  bonde: { merke: "Blom i vase", navn: "Fjola", sted: "Jæren" },
  linjer: [{ navn: "Candy Scoop", type: "sort" as const, antall: 3 }],
  hent: "https://butikk.test/hent",
  slett: "https://butikk.test/slett",
}

describe("e-posten om et lagret brett", () => {
  it("nevner begge bøndene når droppet har en medbonde", () => {
    const epost = brettepost({ ...felles, medbonder: [{ merke: "Blomster i Byen" }] })
    expect(epost.tekst).toContain("Du lagret et brett i Scoop fra Blom i vase og Blomster i Byen.")
    // Øverst står merkene, ikke navnet og stedet til den ene.
    expect(epost.tekst.split("\n")[0]).toBe("Blom i vase og Blomster i Byen")
    expect(brettepost({ ...felles, sprak: "en", medbonder: [{ merke: "Blomster i Byen" }] }).tekst).toContain(
      "Blom i vase and Blomster i Byen"
    )
  })

  it("står som før når droppet har én bonde", () => {
    const epost = brettepost({ ...felles, medbonder: [] })
    expect(epost.tekst.split("\n")[0]).toBe("Blom i vase · Fjola, Jæren")
    expect(epost.tekst).toContain("Du lagret et brett i Scoop fra Blom i vase.")
  })
})

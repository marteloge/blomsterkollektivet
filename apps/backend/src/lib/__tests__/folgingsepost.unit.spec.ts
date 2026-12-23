/// <reference types="jest" />
import {
  droppApnetDel,
  folgingsepost,
  fristSnartDel,
  nyHendelseDel,
  velkommenDel,
  type Epostdel,
} from "../varsel"
import { KOLLEKTIVET } from "../epost/tema"

// Hver e-post om det hun følger, skal kunne lages på alle språk, med avmelding og «Velg hva du får» i både HTML og
// tekst, og uten at noe bonden har skrevet blir HTML (regel 7 i docs/folg-og-varsler.md).

const BUTIKK = "https://butikk.test"
const bonde = { merke: "Blomster <i> Byen", navn: "Marte", sted: "Stavanger", handle: "blomster-i-byen" }
const dropp = {
  navn: "Scoop",
  handle: "scoop",
  ingress: "Tretten sorter & mer",
  frist_at: new Date("2027-01-31T22:59:59Z"),
  stenger_at: null,
  sendes: "April 2027",
  frakt: 79,
  antall_sorter: 13,
}
const hendelse = {
  type: "kurs",
  tittel: "Såkurs <script>",
  tekst: "Første avsnitt.\n\nAndre avsnitt.",
  dato: "2027-03-13",
  fra: "11:00",
  til: "14:00",
  sted: "hagen",
  sted_tekst: null,
  pris: "350 kr",
  plasser: 8,
}

const deler = (sprak: string) => [
  velkommenDel(sprak, { mal_type: "bonde", navn: bonde.merke, personnavn: "Marte", sted: "Stavanger", sti: "/bonde/b" }, ["dropp", "frist"], BUTIKK),
  velkommenDel(sprak, { mal_type: "slekt", navn: "Skabiosa", personnavn: null, sted: null, sti: "/blomst/skabiosa" }, [], BUTIKK),
  velkommenDel(sprak, { mal_type: "nyhetsbrev", navn: "", personnavn: null, sted: null, sti: "/" }, [], BUTIKK),
  droppApnetDel(sprak, { dropp, bonde, medbonder: [], plante: null }, BUTIKK),
  droppApnetDel(sprak, { dropp, bonde, medbonder: [], plante: "Skabiosa" }, BUTIKK),
  fristSnartDel(sprak, { dropp, bonde, medbonder: [], dager: 3 }, BUTIKK),
  nyHendelseDel(sprak, { hendelse, bonde }, BUTIKK),
]

describe("e-postene om det hun følger", () => {
  for (const sprak of ["nb", "sv", "da", "en"]) {
    it(`kan lages på ${sprak}, én og én og samlet`, () => {
      const alle = deler(sprak)
      const medAv: Epostdel[] = alle.map(({ del }, i) => ({ ...del, av: { href: `${BUTIKK}/varsler/av/n${i}`, tekst: "av" } }))
      for (const utvalg of [...medAv.map((d) => [d]), medAv]) {
        const epost = {
          sprak,
          tema: KOLLEKTIVET,
          emne: alle[0].emne,
          innledning: utvalg.length > 1 ? "Samlet" : null,
          deler: utvalg,
          fordi: "Fordi",
          av: utvalg[0].av,
          velg: `${BUTIKK}/varsler/lenke`,
          ikkeDeg: null,
        }
        const { html, tekst } = folgingsepost(epost)
        for (const lenke of [epost.av.href, epost.velg]) {
          expect(html).toContain(lenke)
          expect(tekst).toContain(lenke)
        }
        expect(html).not.toContain("<script>")
        expect(html).not.toContain("<i> Byen")
        // Ingen plassholder er stående uten verdi.
        expect(html).not.toMatch(/\{\w+\}/)
        expect(tekst).not.toMatch(/\{\w+\}/)
      }
    })
  }

  it("skriver fristen og antall dager på mottakerens språk", () => {
    expect(fristSnartDel("nb", { dropp, bonde, medbonder: [], dager: 1 }, BUTIKK).emne).toBe(
      "1 dag igjen: Scoop fra Blomster <i> Byen"
    )
    expect(fristSnartDel("en", { dropp, bonde, medbonder: [], dager: 3 }, BUTIKK).del.overlinje).toBe(
      "3 days left. The deadline is 31 January."
    )
  })

  // Et dropp to bønder har sammen: e-posten nevner begge, hovedbonden først, og lenken går til hovedbondens adresse.
  it("nevner alle bøndene når droppet har medbønder", () => {
    const hoved = { merke: "Blom i vase", navn: "Fjola", sted: "Jæren", handle: "blom-i-vase" }
    const med = [{ merke: "Blomster i Byen", navn: "Marte", sted: "Stavanger", handle: "blomster-i-byen" }]
    const apnet = droppApnetDel("nb", { dropp, bonde: hoved, medbonder: med, plante: null }, BUTIKK)
    expect(apnet.emne).toBe("Scoop er åpent hos Blom i vase og Blomster i Byen")
    expect(apnet.del.overlinje).toBe("Blom i vase og Blomster i Byen")
    expect(apnet.del.avsnitt[0]).toBe("Blom i vase og Blomster i Byen har åpnet Scoop. Bestill før fristen.")
    expect(apnet.del.lenke.href).toBe(`${BUTIKK}/bonde/blom-i-vase/dropp/scoop`)
    expect(droppApnetDel("en", { dropp, bonde: hoved, medbonder: med, plante: null }, BUTIKK).del.avsnitt[0]).toBe(
      "Blom i vase and Blomster i Byen have opened Scoop. Order before the deadline."
    )
    expect(droppApnetDel("en", { dropp, bonde: hoved, medbonder: [], plante: null }, BUTIKK).del.avsnitt[0]).toBe(
      "Blom i vase has opened Scoop. Order before the deadline."
    )
    expect(fristSnartDel("nb", { dropp, bonde: hoved, medbonder: med, dager: 2 }, BUTIKK).emne).toBe(
      "2 dager igjen: Scoop fra Blom i vase og Blomster i Byen"
    )
  })
})

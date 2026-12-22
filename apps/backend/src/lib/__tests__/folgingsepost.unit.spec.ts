/// <reference types="jest" />
import {
  droppApnetDel,
  folgingsepostHtml,
  folgingsepostTekst,
  fristSnartDel,
  nyHendelseDel,
  velkommenDel,
  type Epostdel,
} from "../varsel"

// Hver e-post om det hun følger, skal kunne lages på alle språk, med avmelding og «Velg hva du får» i både HTML og
// tekst, og uten at noe bonden har skrevet blir HTML (regel 7 i docs/folg-og-varsler.md).

const BUTIKK = "https://butikk.test"
const bonde = { merke: "Blomster <i> Byen", navn: "Marte", sted: "Stavanger", handle: "blomster-i-byen" }
const dropp = {
  navn: "Scoop",
  handle: "scoop",
  ingress: "Tretten sorter & mer",
  frist_at: new Date("2027-01-31T22:59:59Z"),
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
  droppApnetDel(sprak, { dropp, bonde, plante: null }, BUTIKK),
  droppApnetDel(sprak, { dropp, bonde, plante: "Skabiosa" }, BUTIKK),
  fristSnartDel(sprak, { dropp, bonde, dager: 3 }, BUTIKK),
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
          emne: alle[0].emne,
          innledning: utvalg.length > 1 ? "Samlet" : null,
          deler: utvalg,
          fordi: "Fordi",
          av: utvalg[0].av,
          velg: `${BUTIKK}/varsler/lenke`,
          ikkeDeg: null,
        }
        const html = folgingsepostHtml(epost)
        const tekst = folgingsepostTekst(epost)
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
    expect(fristSnartDel("nb", { dropp, bonde, dager: 1 }, BUTIKK).emne).toBe("1 dag igjen: Scoop fra Blomster <i> Byen")
    expect(fristSnartDel("en", { dropp, bonde, dager: 3 }, BUTIKK).del.overlinje).toBe(
      "3 days left. The deadline is 31 January."
    )
  })
})

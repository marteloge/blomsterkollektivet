/// <reference types="jest" />
import { FARGEFORSLAG } from "../../workflows/bondeside/skjema"
import { lesBlomster } from "../epost/bilder"
import { avsnitt, beskjed, blomster, dokument, hilsen, ikkeSvar, knapp, ordretabell, topp } from "../epost/oppsett"
import { fraBonden, KOLLEKTIVET, kontaktadresse, kontrast, lagTema, MORK, type Eposttema } from "../epost/tema"

// Kontrastreglene i docs/epost.md del 4: en e-post skal alltid kunne leses, uansett hvilke farger bonden har valgt.

const HVIT = "#ffffff"
const valg = { merke: "Blom i Vase", logo: null, skrift: "serif" as const }

function lesbar(t: Eposttema) {
  expect(kontrast(t.blekk, HVIT)).toBeGreaterThanOrEqual(7)
  expect(kontrast(t.blekk, t.bunn)).toBeGreaterThanOrEqual(7)
  expect(kontrast(t.tittel, HVIT)).toBeGreaterThanOrEqual(3)
  expect(kontrast(t.tittel, t.bunn)).toBeGreaterThanOrEqual(3)
  expect(kontrast(t.lenke, HVIT)).toBeGreaterThanOrEqual(4.5)
  expect(kontrast(t.knapptekst, t.knapp)).toBeGreaterThanOrEqual(4.5)
  for (const flate of [HVIT, t.bunn, t.boks]) {
    expect(kontrast(t.dempet, flate)).toBeGreaterThanOrEqual(4.5)
  }
  // Mørk modus
  expect(kontrast(t.mork.tittel, MORK.kort)).toBeGreaterThanOrEqual(4.5)
  expect(kontrast(t.mork.lenke, MORK.kort)).toBeGreaterThanOrEqual(4.5)
  expect(kontrast(t.mork.knapp, MORK.kort)).toBeGreaterThanOrEqual(3)
  expect(kontrast(t.mork.knapptekst, t.mork.knapp)).toBeGreaterThanOrEqual(4.5)
}

describe("temaet i e-postene", () => {
  it("regner kontrast som WCAG 2", () => {
    expect(kontrast("#000000", HVIT)).toBeCloseTo(21, 5)
    expect(kontrast("#777777", HVIT)).toBeCloseTo(4.48, 2)
  })

  it("er Blomsterkollektivets burgunder uten endringer", () => {
    expect(KOLLEKTIVET.tittel).toBe("#5e1a2b")
    expect(KOLLEKTIVET.knapptekst).toBe(HVIT)
    lesbar(KOLLEKTIVET)
  })

  for (const [navn, farger] of Object.entries(FARGEFORSLAG)) {
    it(`holder kontrasten med forslaget ${navn}, og beholder fargene`, () => {
      const t = lagTema(farger, valg)
      lesbar(t)
      // Forslagene er laget med god kontrast, så knappen og titlene er bondens egne.
      expect(t.knapp).toBe(farger.knapp)
      expect(t.tittel).toBe(farger.tittel)
    })
  }

  it("gir mørk knappetekst på en veldig lys knapp, og lenker som kan leses", () => {
    const t = lagTema({ bunn: "#fff8fa", tittel: "#f2a3bd", knapp: "#f2a3bd" }, valg)
    lesbar(t)
    expect(t.knapp).toBe("#f2a3bd")
    expect(t.knapptekst).toBe("#111111")
    expect(t.tittel).not.toBe("#f2a3bd")
  })

  it("lysner en veldig mørk bunn, og teksten er alltid vår", () => {
    const t = lagTema({ bunn: "#101010", tittel: "#0a0a0a", knapp: "#050505" }, valg)
    lesbar(t)
    expect(t.blekk).toBe("#111111")
    expect(t.blekk).toBe(KOLLEKTIVET.blekk)
    expect(kontrast(t.bunn, "#101010")).toBeGreaterThan(5)
  })

  it("gir aldri uleselig tekst, med hvilke farger som helst", () => {
    let fro = 7
    const tilfeldig = () => {
      fro = (fro * 1103515245 + 12345) % 2 ** 31
      return `#${(fro % 0xffffff).toString(16).padStart(6, "0")}`
    }
    for (let i = 0; i < 300; i++) {
      lesbar(lagTema({ bunn: tilfeldig(), tittel: tilfeldig(), knapp: tilfeldig() }, valg))
    }
  })
})

describe("klossene", () => {
  it("escaper det bønder og kunder skriver, i HTML, og har det i tekstutgaven", () => {
    const t = lagTema(FARGEFORSLAG.skog, { ...valg, merke: "Blom <b>i</b> Vase" })
    const { html, tekst } = dokument(t, { sprak: "nb", emne: "Hei <script>", forhandstekst: "Først" }, [
      topp(),
      avsnitt([["Se ", { href: "https://x.test/?a=1&b=\"2\"", tekst: "<lenke>" }]]),
      hilsen({ tekster: ["<img src=x onerror=alert(1)>"], signatur: "Fjola", sitat: true }),
      knapp({ href: "https://x.test/k", tekst: "Gå videre" }),
    ])
    expect(html).not.toMatch(/<script>|<b>i<\/b>|<img src=x|<lenke>/)
    expect(html).toContain("&amp;b=&quot;2&quot;")
    expect(tekst).toContain("Blom <b>i</b> Vase")
    expect(tekst).toContain("<lenke> (https://x.test/?a=1&b=\"2\")")
    expect(tekst).toContain("Gå videre: https://x.test/k")
  })
})

// E-post er enveis (Marte 2026-12-29): det som går i en bondes navn, har ingen svaradresse, og sier nederst at svar
// ikke kommer fram, med lenken dit hun kan skrive.
describe("e-post i en bondes navn", () => {
  it("sendes fra adressen uten svar, aldri med svar til bonden", () => {
    expect(fraBonden("nb", { merke: "Blom i Vase" })).toEqual({
      avsendernavn: "Blom i Vase via Blomsterkollektivet",
      ingenSvar: true,
    })
  })

  it("sier i bunnen at svar ikke kommer fram, med lenken, i HTML og tekst", () => {
    const skriv = "https://butikk.test/bonde/blom-i-vase#kontakt"
    for (const sprak of ["nb", "sv", "da", "en"]) {
      const { html, tekst } = beskjed(KOLLEKTIVET, {
        sprak,
        emne: "Emne",
        tekster: ["Hei"],
        knapp: { href: "https://butikk.test/k", tekst: "Gå" },
        fordi: ["Fordi"],
        ikkeSvar: ikkeSvar(sprak, "Blom i Vase", skriv),
        bunnlenker: [{ href: "https://butikk.test/av", tekst: "Meld av" }],
      })
      const setning = ikkeSvar(sprak, "Blom i Vase", null) as string
      expect(html).toContain(`href="${skriv}"`)
      expect(html).toContain("Blom i Vase</a>")
      expect(tekst).toContain(`Blom i Vase (${skriv})`)
      // Etter «fordi», før avmeldingen.
      const [fordi, sats, av] = ["Fordi", setning, "Meld av"].map((s) => tekst.indexOf(s))
      expect(fordi).toBeLessThan(sats)
      expect(sats).toBeLessThan(av)
    }
  })

  it("har bare setningen når bonden ikke viser kontaktskjemaet", () => {
    const deler = { rekkefolge: ["om", "kontakt"], skjult: [] as string[] }
    expect(kontaktadresse("https://butikk.test", "blom-i-vase", deler)).toBe("https://butikk.test/bonde/blom-i-vase#kontakt")
    expect(kontaktadresse("https://butikk.test", "blom-i-vase", { ...deler, skjult: ["kontakt"] })).toBeNull()
    expect(kontaktadresse("https://butikk.test", "blom-i-vase", { rekkefolge: ["om"], skjult: [] })).toBeNull()

    const { html, tekst } = beskjed(KOLLEKTIVET, {
      sprak: "nb",
      emne: "Emne",
      tekster: ["Hei"],
      knapp: { href: "https://butikk.test/k", tekst: "Gå" },
      fordi: ["Fordi"],
      ikkeSvar: ikkeSvar("nb", "Blom i Vase", null),
    })
    expect(tekst).toContain("Svarer du på denne e-posten, kommer svaret ikke fram.")
    expect(tekst).not.toContain("Skriv til")
    expect(html).not.toContain("Skriv til")
  })
})

// Retten til sortsbildene er ikke avklart, så ingen e-post skal vise blomsterhoder før bryteren slås på.
describe("blomsterbildene", () => {
  const bryter = process.env.EPOST_BLOMSTERBILDER
  afterEach(() => {
    if (bryter === undefined) {
      delete process.env.EPOST_BLOMSTERBILDER
    } else {
      process.env.EPOST_BLOMSTERBILDER = bryter
    }
  })

  it("leser ingen hoder når bryteren er av", async () => {
    delete process.env.EPOST_BLOMSTERBILDER
    const container = { resolve: () => { throw new Error("Spurte etter hodene") } } as never
    await expect(lesBlomster(container, { dropp: "dropp_1" })).resolves.toEqual([])
    await expect(lesBlomster(container, { varer: ["vare_1"] })).resolves.toEqual([])
  })

  it("lager ingen flate og ingen kolonne for hodene uten bilder", () => {
    const { html } = dokument(KOLLEKTIVET, { sprak: "nb", emne: "E", forhandstekst: "F" }, [
      blomster([]),
      ordretabell({ linjer: [{ navn: "Banana Scoop", belop: "1 kr" }] }),
    ])
    expect(html).not.toMatch(/class="[^"]*\b(bk-flate|bk-hodecelle)\b/)
  })
})

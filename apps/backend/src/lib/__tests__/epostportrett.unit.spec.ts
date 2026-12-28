/// <reference types="jest" />
import { hentbarAdresse, utsnitt } from "../epost/portrett"

// Portrettruten henter bildet som er lagret på bonden. Den skal aldri kunne lures til å hente noe annet enn fra
// fillageret eller butikken, og utsnittet skal være det butikken viser.

const steder = { butikk: "https://butikk.test", filadresse: "https://filer.test/static/" }
const hentbar = (bilde: string) => hentbarAdresse(bilde, steder)?.href ?? null

describe("adressen portrettet hentes fra", () => {
  it("henter fra fillageret og fra butikken", () => {
    expect(hentbar("https://filer.test/static/1735-bilde.jpg")).toBe("https://filer.test/static/1735-bilde.jpg")
    expect(hentbar("/folk/marte.jpg")).toBe("https://butikk.test/folk/marte.jpg")
  })

  it("avviser stier som går ut av fillageret, også kodet", () => {
    expect(hentbar("https://filer.test/static/../oauth/authorize?x=1")).toBeNull()
    expect(hentbar("https://filer.test/static/%2e%2e/oauth/authorize")).toBeNull()
    expect(hentbar("https://filer.test/static/%2E%2E%2Fadmin")).toBeNull()
    expect(hentbar("/folk/..%2f..%2fadmin")).toBeNull()
  })

  it("avviser andre verter, andre protokoller og stier utenfor fillageret", () => {
    expect(hentbar("https://filer.test.ond.no/static/x.jpg")).toBeNull()
    expect(hentbar("http://127.0.0.1:9000/static/x.jpg")).toBeNull()
    expect(hentbar("//ond.no/x.jpg")).toBeNull()
    expect(hentbar("https://filer.test/annet/x.jpg")).toBeNull()
    expect(hentbar("file:///etc/passwd")).toBeNull()
    expect(hentbar("https://bruker@filer.test/static/x.jpg")).toBeNull()
    expect(hentbar("/\\ond.no/x.jpg")).toBeNull()
  })
})

describe("utsnittet av portrettet", () => {
  it("bruker fokus 0 % som venstre kant, ikke midten", () => {
    // 2000 × 1000: kvadratet er 1000 px. Fokus 0 % står helt til venstre, 45 % i høyden er hele høyden.
    expect(utsnitt(2000, 1000, "0% 45%", null)).toEqual({ left: 0, top: 0, width: 1000, height: 1000 })
    expect(utsnitt(2000, 1000, "100% 45%", null)).toEqual({ left: 1000, top: 0, width: 1000, height: 1000 })
  })

  it("zoomer rundt fokus, og går til midten uten fokus", () => {
    expect(utsnitt(2000, 1000, "0% 45%", 2)).toEqual({ left: 0, top: 225, width: 500, height: 500 })
    expect(utsnitt(2000, 1000, null, null)).toEqual({ left: 500, top: 0, width: 1000, height: 1000 })
  })
})

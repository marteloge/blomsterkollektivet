/// <reference types="jest" />
import sharp from "sharp"
import { bildeadresse } from "../bilder"
import { FILADRESSE } from "../butikk"
import { butikkadresse } from "../butikk"
import { erFrilagt, kantenErGjennomsiktig } from "../plantebibliotek-frilagt"

// Om et bilde i biblioteket er frilagt (src/lib/plantebibliotek-frilagt.ts).

const SIDE = 40

// Et kvadratisk bilde der hver piksel får fargen og alfaen funksjonen gir.
function piksler(alfa: (x: number, y: number) => number) {
  const data = Buffer.alloc(SIDE * SIDE * 4)
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      data.set([200, 60, 90, alfa(x, y)], (y * SIDE + x) * 4)
    }
  }
  return data
}
const somBilde = (data: Buffer) => sharp(data, { raw: { width: SIDE, height: SIDE, channels: 4 } })

// Et blomsterhode midt i bildet, gjennomsiktig rundt.
const hode = (x: number, y: number) => ((x - 20) ** 2 + (y - 20) ** 2 < 15 ** 2 ? 255 : 0)

describe("erFrilagt", () => {
  it("PNG som er gjennomsiktig rundt blomsten: frilagt", async () => {
    expect(await erFrilagt(await somBilde(piksler(hode)).png().toBuffer())).toBe(true)
  })

  it("PNG med alfakanal, men helt dekkende: ikke frilagt", async () => {
    const fil = await somBilde(piksler(() => 255)).png().toBuffer()
    expect((await sharp(fil).metadata()).hasAlpha).toBe(true)
    expect(await erFrilagt(fil)).toBe(false)
  })

  it("JPEG har ingen alfakanal: ikke frilagt", async () => {
    expect(await erFrilagt(await somBilde(piksler(hode)).jpeg().toBuffer())).toBe(false)
  })

  it("WebP som er gjennomsiktig rundt blomsten: frilagt", async () => {
    expect(await erFrilagt(await somBilde(piksler(hode)).webp({ lossless: true }).toBuffer())).toBe(true)
  })

  it("det som ikke er et bilde, kaster", async () => {
    await expect(erFrilagt(Buffer.from("ikke et bilde"))).rejects.toThrow()
  })
})

describe("kantenErGjennomsiktig", () => {
  it("et fotografi med avrundede hjørner er ikke frilagt", () => {
    const hjorne = (x: number, y: number) => (Math.min(x, SIDE - 1 - x) + Math.min(y, SIDE - 1 - y) < 2 ? 0 : 255)
    expect(kantenErGjennomsiktig(piksler(hjorne), SIDE, SIDE, 4)).toBe(false)
  })

  it("et frilagt hode som går ut over den ene kanten, er fortsatt frilagt", () => {
    const utOver = (x: number, y: number) => ((x - 20) ** 2 + (y - 35) ** 2 < 15 ** 2 ? 255 : 0)
    expect(kantenErGjennomsiktig(piksler(utOver), SIDE, SIDE, 4)).toBe(true)
  })
})

// Adressene frilagt (og kortfargen) henter bilder fra (src/lib/bilder.ts).
describe("bildeadresse", () => {
  const fillager = FILADRESSE.endsWith("/") ? FILADRESSE : `${FILADRESSE}/`

  it("bilder i butikken hentes fra butikken, opplastede fra fillageret", () => {
    expect(bildeadresse("/bibliotek/scabiosa/banana.png")?.href).toBe(`${butikkadresse()}/bibliotek/scabiosa/banana.png`)
    expect(bildeadresse(`${fillager}bilde.png`)?.href).toBe(`${fillager}bilde.png`)
  })

  it("adresser på andre nettsteder hentes ikke", () => {
    expect(bildeadresse("http://169.254.169.254/latest/meta-data")).toBeNull()
    expect(bildeadresse("//annet.example/bilde.png")).toBeNull()
    expect(bildeadresse("/\\annet.example/bilde.png")).toBeNull()
  })

  it("en sti som går ut av fillageret, hentes ikke", () => {
    expect(bildeadresse(`${fillager}../x`)).toBeNull()
    expect(bildeadresse(`${fillager}%2e%2e/x`)).toBeNull()
    expect(bildeadresse(`${fillager}%2E%2E/admin/x`)).toBeNull()
  })
})

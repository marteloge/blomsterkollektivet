import { readFileSync } from "node:fs"
import { join } from "node:path"
import sharp from "sharp"
import { kortfarge, kortfargeAvFil, type Piksler } from "../kortfarge"

// Fasiten er design/runde17/kortfarger.py: de forventede fargene er regnet ut med skriptet på de samme pikslene.

type Rgb = [number, number, number]

function bilde(bredde: number, hoyde: number, farge: (x: number, y: number) => Rgb): Piksler {
  const data = new Uint8Array(bredde * hoyde * 3)
  for (let y = 0; y < hoyde; y++) {
    for (let x = 0; x < bredde; x++) {
      data.set(farge(x, y), (y * bredde + x) * 3)
    }
  }
  return { data, bredde, hoyde, kanaler: 3 }
}

const PALETT: Rgb[] = [[30, 90, 40], [220, 200, 60], [180, 40, 90], [40, 60, 160]]
const ensfarget = (farge: Rgb) => bilde(400, 300, () => farge)
const broket = bilde(500, 400, (x, y) => PALETT[(Math.floor(x / 7) + Math.floor(y / 5)) % 4])
// Grønt øverst og rosa nederst: fokuspunktet avgjør hvilken del som havner under fargelaget.
const delt = bilde(300, 500, (_x, y) => (y < 250 ? PALETT[0] : PALETT[2]))

// WCAG 2: kontrasten mellom svart tekst og fargen.
function kontrastMotSvart(heks: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(heks.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05) / 0.05
}

describe("kortfarge", () => {
  it.each([
    ["mørk", [20, 30, 25], "#D8E5DE"],
    ["lys", [250, 250, 245], "#E2E2DD"],
    ["sterk", [200, 30, 60], "#FED6D5"],
    ["svart", [0, 0, 0], "#E1E1E1"],
    ["hvit", [255, 255, 255], "#E1E1E1"],
  ] as [string, Rgb, string][])("gir skriptets farge for et ensfarget %s bilde", (_navn, farge, forventet) => {
    expect(kortfarge(ensfarget(farge), null)).toBe(forventet)
  })

  it("tar den største fargegruppen i et brokete bilde", () => {
    expect(kortfarge(broket, "30% 60%")).toBe("#D5E1FD")
  })

  it("tar fargen der fokuspunktet legger bildet", () => {
    expect(kortfarge(delt, null)).toBe("#FDD6DD")
    expect(kortfarge(delt, "50% 10%")).toBe("#CDEBCE")
  })

  it("bruker midten når fokus ikke kan leses", () => {
    expect(kortfarge(delt, "midt på")).toBe(kortfarge(delt, "50% 50%"))
  })

  it("gir alltid en farge svart tekst kan stå på (minst 4,5:1)", () => {
    const bildene = [
      ...[[0, 0, 0], [20, 30, 25], [128, 128, 128], [255, 255, 255], [0, 0, 255], [255, 255, 0], [200, 30, 60]].map(
        (farge) => ensfarget(farge as Rgb)
      ),
      broket,
      delt,
      bilde(64, 48, (x, y) => [(x * 37 + y * 11) % 256, (x * 5 + y * 53) % 256, (x * y) % 256]),
    ]
    for (const b of bildene) {
      expect(kontrastMotSvart(kortfarge(b, null))).toBeGreaterThanOrEqual(4.5)
    }
  })

  it("klarer et bilde på noen få piksler", () => {
    expect(kortfarge(bilde(2, 2, () => [10, 120, 200]), null)).toMatch(/^#[0-9A-F]{6}$/)
  })
})

describe("kortfargeAvFil", () => {
  it("gir samme farge som skriptet for bildene i skissen", async () => {
    const mappe = join(__dirname, "../../../../../design/runde17/assets")
    await expect(kortfargeAvFil(readFileSync(join(mappe, "topp/bukett-kosmos.jpg")), "50% 45%")).resolves.toBe("#E4E2D4")
    await expect(kortfargeAvFil(readFileSync(join(mappe, "topp/scoop.webp")), "70% 45%")).resolves.toBe("#FFD7CD")
    await expect(kortfargeAvFil(readFileSync(join(mappe, "prove/marked.jpg")), null)).resolves.toBe("#F0E0BC")
  })

  it("leser en fil med alfakanal", async () => {
    const png = await sharp({ create: { width: 40, height: 30, channels: 4, background: { r: 200, g: 30, b: 60, alpha: 0.5 } } })
      .png()
      .toBuffer()
    await expect(kortfargeAvFil(png, null)).resolves.toBe("#FED6D5")
  })

  it("gir null uten å kaste når filen ikke er et bilde", async () => {
    await expect(kortfargeAvFil(Buffer.from("ikke et bilde"), null)).resolves.toBeNull()
    await expect(kortfargeAvFil(Buffer.alloc(0), null)).resolves.toBeNull()
    const jpeg = await sharp({ create: { width: 40, height: 30, channels: 3, background: "#336699" } }).jpeg().toBuffer()
    await expect(kortfargeAvFil(jpeg.subarray(0, 200), null)).resolves.toBeNull()
  })
})

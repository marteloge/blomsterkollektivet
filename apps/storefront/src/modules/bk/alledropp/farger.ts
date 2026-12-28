import type { Fargegruppe } from "@lib/bk/typer"
import { FARGEHEX } from "@modules/bk/bibliotek/tekster"

// FARGENE PÅ KORTENE i «Alle dropp» (design/runde17/dropp-ny.css, kortbilde=hel).
// Et dropp med toppbilde har kortfargen Medusa har regnet ut fra bildet (toppbilde.farge). Uten den regnes fargen ut her
// fra droppets første farge med samme regel som Medusa bruker på bildet: lysheten låst til OKLCH L 0,91 og metningen
// med tak, så svart tekst alltid kan leses (design/runde17/kortfarger.py). Taket er lavere enn for bildene (0,04 mot
// 0,05), fordi fargene i sortene er renere enn fargene i fotoene.

// Prikken og flaten for hver fargegruppe er de samme som i plantebiblioteket, så en farge ser lik ut begge steder.
// Rekkefølgen er rekkefølgen i filteret.
export const FARGEREKKE = Object.keys(FARGEHEX)
export const fargehex = (gruppe: string) => (gruppe in FARGEHEX ? FARGEHEX[gruppe as Fargegruppe] : null)

// Flaten når droppet ikke har noen farger å gå etter: den varme bunnen, litt mørkere.
const NOYTRAL = "#F3E3D3"

const lin = (v: number) => {
  const c = v / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const ulin = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255

// sRGB til OKLab og tilbake (Björn Ottosson).
const tilOklab = (r: number, g: number, b: number) => {
  const [lr, lg, lb] = [lin(r), lin(g), lin(b)]
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
const fraOklab = (L: number, a: number, b: number) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    ulin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    ulin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    ulin(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}

const hex = (rgb: number[]) =>
  `#${rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("").toUpperCase()}`

// Den lyse kortfargen fra en farge (#RRGGBB): samme kulør, lyshet 0,91 og metning høyst 0,04.
export function lysKortfarge(farge: string) {
  const tall = farge.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
  if (!tall) {
    return null
  }
  const [, a, b] = tilOklab(parseInt(tall[1], 16), parseInt(tall[2], 16), parseInt(tall[3], 16))
  const metning = Math.hypot(a, b)
  const skala = metning > 0.04 ? 0.04 / metning : 1
  return hex(fraOklab(0.91, a * skala, b * skala))
}

// Fargene på flaten til et dropp uten toppbilde, og kortfargen: de to første fargene i sortene, uten hvit, som
// ikke synes på den lyse bunnen. Kortfargen er toppbildets farge når Medusa har regnet den ut.
export function droppfarger(fargegrupper: string[], bildefarge: string | null) {
  const farger = fargegrupper.flatMap((gruppe) => (gruppe === "hvit" ? [] : (fargehex(gruppe) ?? [])))
  const tone = farger[0] ?? NOYTRAL
  return {
    tone,
    tone2: farger[1] ?? tone,
    kortfarge: (bildefarge && /^#[0-9a-f]{6}$/i.test(bildefarge) ? bildefarge : null) ?? lysKortfarge(tone) ?? NOYTRAL,
  }
}

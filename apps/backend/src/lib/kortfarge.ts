import { MedusaError } from "@medusajs/framework/utils"
import sharp from "sharp"
import { erOpplastet } from "./bilder"
import { FILADRESSE } from "./butikk"
import { butikkadresse } from "./oauth"

// KORTFARGEN: fargen bak teksten på droppkortet i «Alle dropp», regnet ut fra toppbildet. Regelen er
// design/runde17/kortfarger.py, og den er fasiten. Her er den skrevet om til TypeScript, med de samme tallene og den
// samme avrundingen, så butikken får samme farge som skissen:
//
//   1. Utsnittet (hel): bildet dekker kortet (374 × 478), forstørret 1,35 ganger i høyden og flyttet opp så fokuspunktet
//      står 15 % ned i kortet. Fargen tas fra bandet 16–40 % ned i kortet, der fargelaget legger seg over bildet.
//      Uten fokuspunkt brukes midten.
//   2. Den rå fargen: bandet skaleres til 96 × 32 (bikubisk, som Pillow), og deles i fem fargegrupper med median cut
//      (som Pillow sin quantize). Den største gruppen er den rå fargen. Gjennomsnittet blir grumsete i brokete bilder.
//   3. Lysheten låses til OKLCH L 0,91, kuløren beholdes, og metningen får tak på 0,05. Da har svart tekst alltid god
//      kontrast mot fargen, uansett hvor mørkt bildet er.
//
// Regnes ut én gang, når toppbildet settes eller byttes (src/workflows/dropp), og lagres som dropp.toppbilde_farge.

const HEL_K = 1.35
const HEL_MAL = 0.15
const HEL_BAND = [0.16, 0.4] as const
const KORT_B = 374
const KORT_H = 478
const LYS_L = 0.91
const LYS_C = 0.05
const BAND_B = 96
const BAND_H = 32
const FARGER = 5

export type Piksler = { data: Uint8Array; bredde: number; hoyde: number; kanaler: number }
export type Rute = { x: number; y: number; bredde: number; hoyde: number }
type Rgb = [number, number, number]

// Pythons round: et tall midt mellom to heltall går til partallet. Utsnittet og fargen avrundes slik i skriptet.
function rund(x: number) {
  const ned = Math.floor(x)
  const rest = x - ned
  if (rest !== 0.5) {
    return rest < 0.5 ? ned : ned + 1
  }
  return ned % 2 === 0 ? ned : ned + 1
}

// Fokuspunktet slik bonden velger det (toppbilde_fokus, CSS object-position «x% y%»). Uten, eller i en annen form,
// brukes midten, som i butikken.
function fokuspunkt(fokus: string | null): [number, number] {
  const treff = fokus?.trim().match(/^(-?\d+(?:\.\d+)?)%\s+(-?\d+(?:\.\d+)?)%$/)
  if (!treff) {
    return [0.5, 0.5]
  }
  const del = (verdi: string) => Math.min(100, Math.max(0, Number(verdi))) / 100
  return [del(treff[1]), del(treff[2])]
}

// Delen av bildet der fargelaget legger seg over teksten (band_hel i skriptet).
export function bandHel(bredde: number, hoyde: number, fokus: string | null): Rute {
  const [fx, fy] = fokuspunkt(fokus)
  const boks = KORT_B / (KORT_H * HEL_K)
  let x = 0
  let b = bredde
  if (bredde / hoyde > boks) {
    b = Math.max(1, rund(hoyde * boks))
    x = rund((bredde - b) * fx)
  }
  const topp = Math.min(0, HEL_MAL - fy * HEL_K)
  const fra = (HEL_BAND[0] - topp) / HEL_K
  const til = (HEL_BAND[1] - topp) / HEL_K
  let y = rund(hoyde * Math.max(0, fra))
  let slutt = rund(hoyde * Math.min(1, til))
  // Et bilde som bare er noen få piksler høyt, kan gi et tomt band. Da tas raden der bandet står.
  if (slutt <= y) {
    slutt = Math.min(hoyde, y + 1)
    y = slutt - 1
  }
  return { x, y, bredde: b, hoyde: slutt - y }
}

// ---------- skaleringen: Pillow sin resize med BICUBIC (src/libImaging/Resample.c), med de samme heltallsvektene

const PRESISJON = 22
const EN = 2 ** PRESISJON

function bikubisk(x: number) {
  const a = -0.5
  x = Math.abs(x)
  if (x < 1) {
    return ((a + 2) * x - (a + 3)) * x * x + 1
  }
  if (x < 2) {
    return (((x - 5) * x + 8) * x - 4) * a
  }
  return 0
}

function vekter(inn: number, ut: number) {
  const skala = inn / ut
  const filterskala = Math.max(1, skala)
  const stotte = 2 * filterskala
  return Array.from({ length: ut }, (_, xx) => {
    const senter = (xx + 0.5) * skala
    const fra = Math.max(0, Math.trunc(senter - stotte + 0.5))
    const antall = Math.min(inn, Math.trunc(senter + stotte + 0.5)) - fra
    const k = Array.from({ length: antall }, (_, x) => bikubisk((x + fra - senter + 0.5) / filterskala))
    const sum = k.reduce((s, w) => s + w, 0)
    const heltall = k.map((w) => {
      const v = sum !== 0 ? w / sum : w
      return v < 0 ? Math.trunc(-0.5 + v * EN) : Math.trunc(0.5 + v * EN)
    })
    return { fra, k: heltall }
  })
}

const klipp = (sum: number) => Math.min(255, Math.max(0, Math.floor(sum / EN)))

// Først bortover, så nedover, og avrundet til 8 bit mellom, som Pillow gjør.
function skaler(bilde: Piksler, bredde: number, hoyde: number): Uint8Array {
  const { data, kanaler } = bilde
  const bort = vekter(bilde.bredde, bredde)
  const mellom = new Uint8Array(bredde * bilde.hoyde * 3)
  for (let y = 0; y < bilde.hoyde; y++) {
    const rad = y * bilde.bredde * kanaler
    for (let xx = 0; xx < bredde; xx++) {
      const { fra, k } = bort[xx]
      for (let c = 0; c < 3; c++) {
        let sum = EN / 2
        for (let x = 0; x < k.length; x++) {
          sum += data[rad + (fra + x) * kanaler + c] * k[x]
        }
        mellom[(y * bredde + xx) * 3 + c] = klipp(sum)
      }
    }
  }
  const ned = vekter(bilde.hoyde, hoyde)
  const ut = new Uint8Array(bredde * hoyde * 3)
  for (let yy = 0; yy < hoyde; yy++) {
    const { fra, k } = ned[yy]
    for (let i = 0; i < bredde * 3; i++) {
      let sum = EN / 2
      for (let y = 0; y < k.length; y++) {
        sum += mellom[(fra + y) * bredde * 3 + i] * k[y]
      }
      ut[yy * bredde * 3 + i] = klipp(sum)
    }
  }
  return ut
}

// ---------- fargegruppene: Pillow sin quantize med MEDIANCUT (src/libImaging/Quant.c), uten k-means

type Farge = { r: number; g: number; b: number; antall: number; nokkel: number }
type Boks = { farger: Farge[]; antall: number; venstre?: Boks; hoyre?: Boks }

const verdi = (farge: Farge | Rgb, akse: number) =>
  Array.isArray(farge) ? farge[akse] : akse === 0 ? farge.r : akse === 1 ? farge.g : farge.b

// Pillow slår opp fargene på denne nøkkelen. To farger med samme nøkkel blir én, slik de blir der.
const nokkel = (r: number, g: number, b: number) =>
  (Math.imul(r, 463) ^ Math.imul(g << 8, 10069) ^ Math.imul(b << 16, 64997)) >>> 0

const omfang = (boks: Boks, akse: number) => {
  const verdier = boks.farger.map((f) => verdi(f, akse))
  return [Math.min(...verdier), Math.max(...verdier)]
}

function volum(boks: Boks) {
  if (!boks.farger.length) {
    return 0
  }
  return [0, 1, 2].reduce((v, akse) => {
    const [lav, hoy] = omfang(boks, akse)
    return v * (hoy - lav + 1)
  }, 1)
}

// Deler boksen på midten av pikslene, langs aksen med størst spenn (vektet som lyshet).
function del(boks: Boks) {
  const vekt = [77, 150, 29]
  let akse = 0
  let best = -1
  for (let i = 0; i < 3; i++) {
    const [lav, hoy] = omfang(boks, i)
    if (best < (hoy - lav) * vekt[i]) {
      best = (hoy - lav) * vekt[i]
      akse = i
    }
  }
  const sortert = [...boks.farger].sort((a, b) => verdi(b, akse) - verdi(a, akse))
  let i = 0
  let venstre = 0
  while (i < sortert.length) {
    venstre += sortert[i].antall
    i++
    if (venstre * 2 > boks.antall) {
      break
    }
  }
  if (i < sortert.length) {
    const skille = verdi(sortert[i - 1], akse)
    while (i < sortert.length && verdi(sortert[i], akse) === skille) {
      i++
    }
  }
  if (i === sortert.length) {
    const siste = verdi(sortert[sortert.length - 1], akse)
    while (i > 0 && verdi(sortert[i - 1], akse) === siste) {
      i--
    }
  }
  const lag = (farger: Farge[]): Boks => ({ farger, antall: farger.reduce((s, f) => s + f.antall, 0) })
  boks.venstre = lag(sortert.slice(0, i))
  boks.hoyre = lag(sortert.slice(i))
}

// Haugen Pillow velger neste boks fra: den med flest piksler. Samme rekkefølge ved likt antall.
class Haug {
  private liste: Boks[] = []
  legg(boks: Boks) {
    const h = this.liste
    let k = h.length + 1
    while (k !== 1 && boks.antall - h[(k >> 1) - 1].antall > 0) {
      h[k - 1] = h[(k >> 1) - 1]
      k >>= 1
    }
    h[k - 1] = boks
  }
  ta(): Boks | undefined {
    const h = this.liste
    const topp = h[0]
    const v = h.pop()
    const antall = h.length
    if (!topp || !v || !antall) {
      return topp
    }
    let k = 1
    while (k * 2 <= antall) {
      let l = k * 2
      if (l < antall && h[l - 1].antall - h[l].antall < 0) {
        l++
      }
      if (v.antall - h[l - 1].antall > 0) {
        break
      }
      h[k - 1] = h[l - 1]
      k = l
    }
    h[k - 1] = v
    return topp
  }
}

const avstand = (a: Rgb, b: Rgb) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2

// Den største fargegruppen i bandet, og hvor stor del av bandet den er.
function storsteGruppe(piksler: Uint8Array): Rgb {
  const n = piksler.length / 3
  const fargene = new Map<number, Farge>()
  const nokler = new Uint32Array(n)
  for (let i = 0; i < n; i++) {
    const [r, g, b] = [piksler[i * 3], piksler[i * 3 + 1], piksler[i * 3 + 2]]
    const k = nokkel(r, g, b)
    nokler[i] = k
    const funnet = fargene.get(k)
    if (funnet) {
      funnet.antall++
    } else {
      fargene.set(k, { r, g, b, antall: 1, nokkel: k })
    }
  }

  const rot: Boks = { farger: [...fargene.values()], antall: n }
  const haug = new Haug()
  haug.legg(rot)
  for (let igjen = FARGER - 1; igjen > 0; igjen--) {
    let boks = haug.ta()
    while (boks && volum(boks) === 1) {
      boks = haug.ta()
    }
    if (!boks) {
      break
    }
    del(boks)
    haug.legg(boks.venstre!)
    haug.legg(boks.hoyre!)
  }

  // Boksene nummereres fra venstre i treet. Paletten er snittet av pikslene i hver boks.
  const boksFor = new Map<number, number>()
  let antallBokser = 0
  const nummerer = (boks: Boks) => {
    if (boks.venstre && boks.hoyre) {
      nummerer(boks.venstre)
      nummerer(boks.hoyre)
      return
    }
    boks.farger.forEach((f) => boksFor.set(f.nokkel, antallBokser))
    if (boks.farger.length) {
      antallBokser++
    }
  }
  nummerer(rot)
  const sum = Array.from({ length: antallBokser }, () => [0, 0, 0, 0])
  for (let i = 0; i < n; i++) {
    const s = sum[boksFor.get(nokler[i])!]
    s[0] += piksler[i * 3]
    s[1] += piksler[i * 3 + 1]
    s[2] += piksler[i * 3 + 2]
    s[3]++
  }
  const palett = sum.map((s): Rgb => [0, 1, 2].map((c) => Math.trunc(0.5 + s[c] / s[3])) as Rgb)

  // Hver piksel får den nærmeste fargen i paletten, med boksens egen farge først ved likt.
  const mellom = palett.map((a) => palett.map((b) => avstand(a, b)))
  const naermest = mellom.map((rad) => rad.map((_, j) => j).sort((a, b) => rad[a] - rad[b] || a - b))
  const antall = new Array<number>(antallBokser).fill(0)
  const kjent = new Map<number, number>()
  for (let i = 0; i < n; i++) {
    const piksel: Rgb = [piksler[i * 3], piksler[i * 3 + 1], piksler[i * 3 + 2]]
    const eksakt = (piksel[0] << 16) | (piksel[1] << 8) | piksel[2]
    let valgt = kjent.get(eksakt)
    if (valgt === undefined) {
      const boks = boksFor.get(nokler[i])!
      valgt = boks
      let best = avstand(palett[boks], piksel)
      const grense = best * 4
      for (const j of naermest[boks]) {
        if (mellom[boks][j] > grense) {
          break
        }
        const d = avstand(palett[j], piksel)
        if (d < best) {
          best = d
          valgt = j
        }
      }
      kjent.set(eksakt, valgt)
    }
    antall[valgt]++
  }
  // Ved likt antall vinner den siste, som max() over (antall, nummer) i skriptet.
  let storst = 0
  antall.forEach((a, i) => {
    if (a >= antall[storst]) {
      storst = i
    }
  })
  return palett[storst]
}

// ---------- fargen: sRGB og OKLab (Björn Ottosson)

const lin = (v: number) => {
  v /= 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const ulin = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255

function tilOklab([r8, g8, b8]: Rgb): Rgb {
  const [r, g, b] = [lin(r8), lin(g8), lin(b8)]
  const l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
  const m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
  const s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function fraOklab(L: number, a: number, b: number): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    ulin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    ulin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    ulin(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}

const tilByte = (rgb: Rgb) => rgb.map((v) => rund(Math.min(255, Math.max(0, v)))) as Rgb

// Samme kulør, ny lyshet, metningen med tak. Er fargen utenfor sRGB, trekkes metningen ned til den passer.
function medLyshet(rgb: Rgb, L: number, tak: number): Rgb {
  let [, a, b] = tilOklab(rgb)
  const c = Math.hypot(a, b)
  if (c > tak) {
    a = (a * tak) / c
    b = (b * tak) / c
  }
  for (let i = 0; i < 40; i++) {
    const ut = fraOklab(L, a, b)
    if (ut.every((v) => v >= -0.5 && v <= 255.5)) {
      return tilByte(ut)
    }
    a *= 0.9
    b *= 0.9
  }
  return tilByte(fraOklab(L, 0, 0))
}

const heks = (rgb: Rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase()

// Kortfargen av bandet (pikslene fra bandHel). #RRGGBB.
export function fargeAvBand(band: Piksler) {
  return heks(medLyshet(storsteGruppe(skaler(band, BAND_B, BAND_H)), LYS_L, LYS_C))
}

// Kortfargen av hele bildet, med bondens fokuspunkt. #RRGGBB.
export function kortfarge(bilde: Piksler, fokus: string | null) {
  const rute = bandHel(bilde.bredde, bilde.hoyde, fokus)
  const data = new Uint8Array(rute.bredde * rute.hoyde * bilde.kanaler)
  for (let y = 0; y < rute.hoyde; y++) {
    const start = ((rute.y + y) * bilde.bredde + rute.x) * bilde.kanaler
    data.set(bilde.data.subarray(start, start + rute.bredde * bilde.kanaler), y * rute.bredde * bilde.kanaler)
  }
  return fargeAvBand({ data, bredde: rute.bredde, hoyde: rute.hoyde, kanaler: bilde.kanaler })
}

// ---------- bildet

// Samme grense som opplastingen (src/lib/bilder.ts). Større bilder finnes ikke i butikken.
const MAKS_BYTE = 8 * 1024 * 1024
// Et lite bilde kan pakkes ut til et enormt et. 50 millioner piksler er mer enn noe kamera i en telefon gir.
const MAKS_PIKSLER = 50_000_000
const TIDSGRENSE_MS = 5000

async function regn(fil: Buffer, fokus: string | null) {
  const valg = { failOn: "error", limitInputPixels: MAKS_PIKSLER } as const
  const { autoOrient } = await sharp(fil, valg).metadata()
  const rute = bandHel(autoOrient.width, autoOrient.height, fokus)
  // Bildet snus slik EXIF sier, som i nettleseren, før bandet skjæres ut. Alfakanalen tas bort, som convert("RGB").
  const { data, info } = await sharp(fil, valg)
    .autoOrient()
    .extract({ left: rute.x, top: rute.y, width: rute.bredde, height: rute.hoyde })
    .toColourspace("srgb")
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return fargeAvBand({ data, bredde: info.width, hoyde: info.height, kanaler: info.channels })
}

// Kortfargen av en bildefil. null når filen ikke kan leses som et bilde.
export async function kortfargeAvFil(fil: Buffer, fokus: string | null) {
  return regn(fil, fokus).catch(() => null)
}

// Adressen bildet hentes fra. Bare bilder som er lastet opp hit (erOpplastet): fillageret, eller en sti i butikken.
// Stien tolkes før den sjekkes igjen, så «/static/../noe» ikke leder ut av fillageret.
function bildeadresse(url: string) {
  if (!erOpplastet(url)) {
    return null
  }
  if (url.startsWith("/")) {
    const butikk = new URL(butikkadresse())
    const adresse = new URL(url, butikk)
    return adresse.origin === butikk.origin ? adresse : null
  }
  const fillager = new URL(FILADRESSE)
  const adresse = new URL(url)
  return adresse.origin === fillager.origin && adresse.pathname.startsWith(fillager.pathname) ? adresse : null
}

async function hentFil(adresse: URL) {
  // Omdirigeringer følges ikke: de kunne ført forespørselen et annet sted enn adressen som ble sjekket.
  const svar = await fetch(adresse, { redirect: "error", signal: AbortSignal.timeout(TIDSGRENSE_MS) })
  if (!svar.ok || !svar.body) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, `svarte ${svar.status}`)
  }
  if (Number(svar.headers.get("content-length") ?? 0) > MAKS_BYTE) {
    await svar.body.cancel()
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "bildet er for stort")
  }
  const leser = svar.body.getReader()
  const deler: Uint8Array[] = []
  let storrelse = 0
  for (let del = await leser.read(); !del.done; del = await leser.read()) {
    storrelse += del.value.length
    if (storrelse > MAKS_BYTE) {
      await leser.cancel()
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "bildet er for stort")
    }
    deler.push(del.value)
  }
  return Buffer.concat(deler)
}

// Kortfargen av toppbildet på adressen. Kaster aldri: går noe galt (adressen, nettverket, bildet), er svaret null,
// og butikken bruker en farge fra droppets egne farger. Fargen skal aldri stoppe bonden.
export async function hentKortfarge(url: string, fokus: string | null, varsle?: (melding: string) => void) {
  try {
    const adresse = bildeadresse(url)
    if (!adresse) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "adressen er ikke et opplastet bilde")
    }
    return await regn(await hentFil(adresse), fokus)
  } catch (feil) {
    // fetch sier bare «fetch failed». Hvorfor (oppslaget, tilkoblingen, tidsgrensen) står i cause.
    const hvorfor =
      feil instanceof Error ? [feil.message, "cause" in feil ? feil.cause : null].filter(Boolean).join(": ") : String(feil)
    varsle?.(`Kortfargen for ${url} ble ikke regnet ut: ${hvorfor}`)
    return null
  }
}

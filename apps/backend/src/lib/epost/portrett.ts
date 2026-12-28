import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createHash } from "node:crypto"
import sharp from "sharp"
import { FILADRESSE } from "../butikk"
import { backendadresse, butikkadresse } from "../folging"

// PORTRETTET I E-POSTENE: bondens portrett som en liten JPEG (192 px, kvadrat), utsnittet hun har valgt på profilen.
// Portrettet hun laster opp, er et vanlig foto (Martes er 410 kB), og e-posten viser det i 48 px. Ruten
// /epost/portrett/:handle (src/api/epost/portrett) gir dette, uten informasjonskapsler og uten nøkkel, så alle
// e-postprogrammer kan hente det. Alltid JPEG, så Outlook kan vise det uansett hva den ber om.
//
// TAKET: bildet lages første gang det åpnes, og ligger i minnet i Medusa-prosessen, høyst 200 portretter. Etter en
// omstart lages det på nytt, og med flere prosesser lager hver sin. Neste steg er å lage den lille kopien når
// portrettet lastes opp (lagreBilde i src/lib/bilder.ts), og lenke rett til den. Da trengs heller ingen henting her.

const SIDE = 192
const MAKS_I_MINNET = 200
// Som grensen for opplasting (src/lib/bilder.ts). Pikslene er begrenset for seg, så et lite bilde med enorme mål
// ikke tar minnet når sharp pakker det ut.
const MAKS_BYTE = 8 * 1024 * 1024
const MAKS_PIKSLER = 50_000_000
// Et portrett som ikke kunne lages, prøves ikke igjen før om ett minutt, så hver åpning ikke gir en ny henting og en
// ny advarsel i loggen.
const PAUSE_ETTER_FEIL = 60_000

const minne = new Map<string, Buffer>()
const feilet = new Map<string, number>()
// Samtidige forespørsler etter samme portrett deler én henting.
const underveis = new Map<string, Promise<Buffer>>()

// Samme format som adressen til en bonde (opprett-bonde.ts).
export const erHandle = (handle: string) => handle.length <= 100 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(handle)

// ADRESSEN SOM KAN HENTES: bare http og https, og bare fra fillageret (under stien dets) eller fra butikken selv.
// Adressen tolkes, og det tolkede sammenlignes, så «/static/../annet» eller en annen vert i forkledning ikke slipper
// gjennom. «..», kodet eller ikke, avvises før tolkingen, for tolkingen ville ellers ha fjernet det. Null ellers.
export function hentbarAdresse(bilde: string, { butikk, filadresse }: { butikk: string; filadresse: string }) {
  if (/\.\.|%2e|%2f|%5c|[\\\s\u0000-\u001f\u007f]/i.test(bilde)) {
    return null
  }
  let url: URL
  try {
    url = new URL(bilde, butikk.endsWith("/") ? butikk : `${butikk}/`)
  } catch {
    return null
  }
  const [lager, hjem] = [new URL(filadresse), new URL(butikk)]
  const lagerSti = lager.pathname.endsWith("/") ? lager.pathname : `${lager.pathname}/`
  const lov =
    (url.protocol === "http:" || url.protocol === "https:") &&
    !url.username &&
    !url.password &&
    ((url.origin === lager.origin && url.pathname.startsWith(lagerSti)) || url.origin === hjem.origin)
  return lov ? url : null
}

type Bonderad = { handle: string; bilde: string | null; bilde_fokus: string | null; bilde_zoom: number | null }

// Utsnittet slik butikken viser det (.bonde img i blaatrykk.css): object-fit cover med fokus som object-position,
// og så skalert med zoom rundt fokus. Regnet i pikslene i originalen. Uten fokus: midten.
export function utsnitt(bredde: number, hoyde: number, fokus: string | null, zoom: number | null) {
  const andel = (del: string | undefined) => {
    const tall = parseFloat(del ?? "")
    return Number.isFinite(tall) ? Math.min(1, Math.max(0, tall / 100)) : 0.5
  }
  const [fx, fy] = (fokus ?? "").split(" ")
  const [x, y] = [andel(fx), andel(fy)]
  const kant = Math.min(bredde, hoyde)
  // Fokuspunktet i originalen: med cover og object-position x % står punktet x % inn i bildet.
  const punkt = { x: bredde * x, y: hoyde * y }
  const side = Math.floor(kant / Math.max(1, zoom ?? 1))
  return {
    left: Math.round(Math.min(bredde - side, Math.max(0, punkt.x - side * x))),
    top: Math.round(Math.min(hoyde - side, Math.max(0, punkt.y - side * y))),
    width: side,
    height: side,
  }
}

const nokkel = (b: Bonderad) => `${b.handle}|${b.bilde}|${b.bilde_fokus}|${b.bilde_zoom}`

// Adressen e-posten lenker til. v endres med portrettet og utsnittet, så e-postprogrammer som har lagret det gamle,
// henter det nye. Null uten portrett.
export function portrettadresse(container: MedusaContainer, b: Bonderad) {
  if (!b.bilde) {
    return null
  }
  const v = createHash("sha256").update(nokkel(b)).digest("hex").slice(0, 10)
  return `${backendadresse(container)}/epost/portrett/${encodeURIComponent(b.handle)}?v=${v}`
}

const huskBegrenset = <T>(kart: Map<string, T>, k: string, verdi: T) => {
  if (kart.size >= MAKS_I_MINNET) {
    kart.delete(kart.keys().next().value!)
  }
  kart.set(k, verdi)
}

// Henter fila uten å følge omdirigeringer, og høyst MAKS_BYTE, også når Content-Length mangler eller lyver.
async function hent(url: URL) {
  const svar = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(10_000) })
  if (!svar.ok || !svar.body) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Portrettet svarte ${svar.status}`)
  }
  if (Number(svar.headers.get("content-length") ?? 0) > MAKS_BYTE) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Portrettet er større enn 8 MB")
  }
  const deler: Uint8Array[] = []
  let lest = 0
  for await (const del of svar.body as unknown as AsyncIterable<Uint8Array>) {
    lest += del.length
    if (lest > MAKS_BYTE) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Portrettet er større enn 8 MB")
    }
    deler.push(del)
  }
  return Buffer.concat(deler)
}

async function lag(url: URL, b: Bonderad) {
  const valg = { failOn: "error" as const, limitInputPixels: MAKS_PIKSLER }
  // Først rotert slik EXIF sier, så målene er de bildet vises med.
  const rotert = await sharp(await hent(url), valg).rotate().toBuffer()
  const { width = 0, height = 0 } = await sharp(rotert, valg).metadata()
  return sharp(rotert, valg)
    .extract(utsnitt(width, height, b.bilde_fokus, b.bilde_zoom))
    .resize(SIDE, SIDE)
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer()
}

// JPEG-en til en godkjent bonde med portrett. Null når bonden ikke finnes, ikke er godkjent, ikke har portrett, når
// adressen ikke kan hentes, eller når det feilet for under ett minutt siden. Kaster når hentingen eller sharp feiler.
export async function lagPortrett(container: MedusaContainer, handle: string): Promise<Buffer | null> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["handle", "bilde", "bilde_fokus", "bilde_zoom"],
    filters: { handle, status: "godkjent" },
  })
  const b = data[0] as Bonderad | undefined
  // Bare bildet som er lagret på bonden.
  const url = b?.bilde ? hentbarAdresse(b.bilde, { butikk: butikkadresse(container), filadresse: FILADRESSE }) : null
  if (!b || !url) {
    return null
  }
  const k = nokkel(b)
  const lagret = minne.get(k)
  if (lagret) {
    return lagret
  }
  if ((feilet.get(k) ?? 0) > Date.now()) {
    return null
  }
  const pagar = underveis.get(k)
  if (pagar) {
    return pagar
  }
  const ny = lag(url, b)
  underveis.set(k, ny)
  try {
    const jpeg = await ny
    huskBegrenset(minne, k, jpeg)
    return jpeg
  } catch (e) {
    huskBegrenset(feilet, k, Date.now() + PAUSE_ETTER_FEIL)
    throw e
  } finally {
    underveis.delete(k)
  }
}

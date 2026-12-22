import { inflateRawSync } from "node:zlib"
import { MedusaError } from "@medusajs/framework/utils"
import type { Nyttpostnummer } from "../../modules/kart/service"

// KILDENE TIL PUNKTENE (docs/kart.md, «Fra postnummer til punkt»):
//   Norge:              Kartverkets postnummerområder (GeoJSON, CC BY 4.0), et punkt på flaten til hvert område.
//   Sverige og Danmark: GeoNames (CC BY 4.0), punktet slik det står.
//   Adressene i Norge:  Kartverkets adresse-API, for antallet adresser i et postnummer og for hele adressen.
//   Kommunene i Norge:  Kartverkets kommuneinfo, et punkt i kommunen.

const KARTVERKET_POSTNUMRE =
  "https://nedlasting.geonorge.no/geonorge/Basisdata/Postnummeromrader/GeoJSON/Basisdata_0000_Norge_4258_Postnummeromrader_GeoJSON.zip"
const GEONAMES = (land: string) => `https://download.geonames.org/export/zip/${land}.zip`
const ADRESSER = "https://ws.geonorge.no/adresser/v1/sok"
const KOMMUNER = "https://ws.geonorge.no/kommuneinfo/v1/kommuner/"

export type Punkt = { lat: number; lon: number }

async function hent(url: string, sekunder: number) {
  const svar = await fetch(url, { signal: AbortSignal.timeout(sekunder * 1000) })
  if (!svar.ok) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `${url} svarte ${svar.status}`)
  }
  return svar
}

// Filene i en zip-fil. Bare det kildene bruker: uten zip64, lagret eller komprimert med deflate.
function lesZip(zip: Buffer) {
  const slutt = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
  if (slutt < 0) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Ikke en zip-fil")
  }
  const antall = zip.readUInt16LE(slutt + 10)
  let pos = zip.readUInt32LE(slutt + 16)
  const filer = new Map<string, Buffer>()
  for (let i = 0; i < antall; i++) {
    const metode = zip.readUInt16LE(pos + 10)
    const storrelse = zip.readUInt32LE(pos + 20)
    const navnlengde = zip.readUInt16LE(pos + 28)
    const ekstra = zip.readUInt16LE(pos + 30)
    const kommentar = zip.readUInt16LE(pos + 32)
    const lokal = zip.readUInt32LE(pos + 42)
    const navn = zip.toString("utf8", pos + 46, pos + 46 + navnlengde)
    const start = lokal + 30 + zip.readUInt16LE(lokal + 26) + zip.readUInt16LE(lokal + 28)
    const data = zip.subarray(start, start + storrelse)
    filer.set(navn, metode === 8 ? inflateRawSync(data) : data)
    pos += 46 + navnlengde + ekstra + kommentar
  }
  return filer
}

const lastZip = async (url: string) => lesZip(Buffer.from(await (await hent(url, 120)).arrayBuffer()))

// FLATENE. En flate er ringer med [lengdegrad, breddegrad]: den ytre først, så hullene.
type Ring = number[][]
type Flate = Ring[]

// Arealet med fortegn (skolisseformelen), i grader. Brukes bare til å sammenligne flater som ligger tett.
const ringareal = (ring: Ring) => {
  let sum = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
  }
  return sum / 2
}

const flateareal = (flate: Flate) =>
  Math.abs(ringareal(flate[0])) - flate.slice(1).reduce((sum, hull) => sum + Math.abs(ringareal(hull)), 0)

// Tyngdepunktet, med hullene trukket fra.
function tyngdepunkt(flate: Flate) {
  let areal = 0
  let x = 0
  let y = 0
  flate.forEach((ring, nr) => {
    const fortegn = (nr === 0 ? 1 : -1) * Math.sign(ringareal(ring))
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const ledd = (ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]) * fortegn
      areal += ledd
      x += (ring[j][0] + ring[i][0]) * ledd
      y += (ring[j][1] + ring[i][1]) * ledd
    }
  })
  return areal ? [x / (3 * areal), y / (3 * areal)] : null
}

// Krysningene mellom en vannrett linje og kantene, sortert. Par av dem er strekningene inne på flaten.
function krysninger(flate: Flate, y: number) {
  const xer: number[] = []
  for (const ring of flate) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[j]
      const [bx, by] = ring[i]
      if (ay > y !== by > y) {
        xer.push(ax + ((y - ay) * (bx - ax)) / (by - ay))
      }
    }
  }
  return xer.sort((a, b) => a - b)
}

// Et punkt som ligger på flaten, som PostGIS' ST_PointOnSurface. Tyngdepunktet når det ligger inne på flaten, for det
// er midt i området. Ellers (et område rundt en fjord eller formet som en hestesko) midten av den lengste strekningen
// inne på flaten langs breddegraden gjennom tyngdepunktet.
export function punktPaFlaten(flate: Flate): Punkt {
  const midt = tyngdepunkt(flate)
  const ytre = flate[0]
  const y = midt?.[1] ?? (Math.min(...ytre.map((p) => p[1])) + Math.max(...ytre.map((p) => p[1]))) / 2
  const xer = krysninger(flate, y)
  if (midt) {
    // Et oddetall krysninger til venstre for punktet betyr at det er inne på flaten.
    const venstre = xer.filter((x) => x < midt[0]).length
    if (venstre % 2 === 1) {
      return { lat: midt[1], lon: midt[0] }
    }
  }
  let best: [number, number] | null = null
  for (let i = 0; i + 1 < xer.length; i += 2) {
    if (!best || xer[i + 1] - xer[i] > best[1] - best[0]) {
      best = [xer[i], xer[i + 1]]
    }
  }
  return best ? { lat: y, lon: (best[0] + best[1]) / 2 } : { lat: ytre[0][1], lon: ytre[0][0] }
}

type Postnummerflate = {
  geometry: { type: "Polygon"; coordinates: Flate } | { type: "MultiPolygon"; coordinates: Flate[] }
  properties: { postnummer: string; poststed: string | null; kommune: string | null }
}

// NORGE: ett punkt per postnummer, på den største flaten når et postnummer har flere (øyer).
export async function postnumreNorge(): Promise<Nyttpostnummer[]> {
  const filer = await lastZip(KARTVERKET_POSTNUMRE)
  const fil = [...filer.entries()].find(([navn]) => navn.endsWith(".geojson"))
  if (!fil) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Kartverkets fil med postnummerområder mangler i zip-filen")
  }
  const innhold = JSON.parse(fil[1].toString("utf8")) as Record<string, { features?: Postnummerflate[] }>
  const omrader = Object.entries(innhold).find(([navn]) => navn.endsWith("postnummeromrade"))?.[1].features ?? []
  const storst = new Map<string, { flate: Flate; areal: number; egenskaper: Postnummerflate["properties"] }>()
  for (const omrade of omrader) {
    const flater = omrade.geometry.type === "Polygon" ? [omrade.geometry.coordinates] : omrade.geometry.coordinates
    for (const flate of flater) {
      const areal = flateareal(flate)
      const nr = omrade.properties.postnummer
      if (!storst.has(nr) || storst.get(nr)!.areal < areal) {
        storst.set(nr, { flate, areal, egenskaper: omrade.properties })
      }
    }
  }
  if (storst.size < 1000) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Kartverkets fil har bare ${storst.size} postnumre`)
  }
  return [...storst.entries()].map(([postnummer, { flate, egenskaper }]) => ({
    postnummer,
    poststed: egenskaper.poststed,
    kommune: egenskaper.kommune,
    ...punktPaFlaten(flate),
  }))
}

// SVERIGE OG DANMARK: GeoNames har én linje per postnummer og sted, med tabulator mellom feltene. Står et postnummer
// flere ganger, brukes snittet.
export async function postnumreGeonames(land: "SE" | "DK"): Promise<Nyttpostnummer[]> {
  const fil = (await lastZip(GEONAMES(land))).get(`${land}.txt`)
  if (!fil) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `${land}.txt mangler i GeoNames-filen`)
  }
  const samlet = new Map<string, { poststed: string; lat: number; lon: number; antall: number }>()
  for (const linje of fil.toString("utf8").split("\n")) {
    const felt = linje.split("\t")
    const postnummer = (felt[1] ?? "").replace(/\D/g, "")
    const lat = Number(felt[9])
    const lon = Number(felt[10])
    if (!postnummer || !Number.isFinite(lat) || !Number.isFinite(lon) || !felt[9] || !felt[10]) {
      continue
    }
    const forrige = samlet.get(postnummer)
    samlet.set(
      postnummer,
      forrige
        ? { ...forrige, lat: forrige.lat + lat, lon: forrige.lon + lon, antall: forrige.antall + 1 }
        : { poststed: felt[2], lat, lon, antall: 1 }
    )
  }
  if (samlet.size < 500) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `GeoNames har bare ${samlet.size} postnumre for ${land}`)
  }
  return [...samlet.entries()].map(([postnummer, s]) => ({
    postnummer,
    poststed: s.poststed,
    kommune: null,
    lat: s.lat / s.antall,
    lon: s.lon / s.antall,
  }))
}

type Adressesvar = {
  metadata: { totaltAntallTreff: number }
  adresser: { representasjonspunkt?: { lat: number; lon: number } }[]
}

const adressesok = async (sok: Record<string, string>) =>
  (await (
    await hent(`${ADRESSER}?${new URLSearchParams({ ...sok, treffPerSide: "1", utkoordsys: "4258" })}`, 15)
  ).json()) as Adressesvar

// Antallet adresser med postnummeret i Kartverkets adresseregister.
export const adressetall = async (postnummer: string) =>
  (await adressesok({ postnummer })).metadata.totaltAntallTreff

// Punktet for en gateadresse i Norge, eller null når Kartverket ikke finner den.
export async function adressepunkt(adresse: string, postnummer: string): Promise<Punkt | null> {
  const punkt = (await adressesok({ sok: adresse, postnummer })).adresser[0]?.representasjonspunkt
  return punkt ? { lat: punkt.lat, lon: punkt.lon } : null
}

// Et punkt inne i kommunen (kommunenummeret, som «1103»).
export async function kommunepunkt(kommune: string): Promise<Punkt> {
  const svar = (await (await hent(`${KOMMUNER}${encodeURIComponent(kommune)}`, 15)).json()) as {
    punktIOmrade?: { coordinates: [number, number] }
  }
  if (!svar.punktIOmrade) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Kartverket har ikke noe punkt for kommunen ${kommune}`)
  }
  return { lat: svar.punktIOmrade.coordinates[1], lon: svar.punktIOmrade.coordinates[0] }
}

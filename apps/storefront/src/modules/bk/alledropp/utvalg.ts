import type { Droppkort, Droppunkt } from "@lib/bk/typer"
import { FARGEREKKE } from "./farger"

// FILTRENE PÅ «ALLE DROPP» (/dropp), fra design/runde17/dropp-ny-mal.js. Utvalget står i adressen, så siden virker
// uten JavaScript og kan deles: /dropp?sted=stavanger,klepp&livssyklus=flerarig&bruk=snittblomst&blomst=skabiosa&farge=rosa.
// I samme gruppe er det «eller», mellom gruppene «og». Brukes bare på serveren: siden lages med utvalget fra adressen,
// og filterlinjen får valgene ferdige med antall og adresse.

export const GRUPPER = ["sted", "livssyklus", "bruk", "blomst", "farge"] as const
export type Gruppe = (typeof GRUPPER)[number]
export type Droppvalg = Record<Gruppe, string[]>

// Verdiene med navn i meldingene (dropp.liste.filter.verdi), i rekkefølgen de står i listene og i adressen. En ny
// verdi fra Medusa vises som den er, sist. Steder og blomster står alfabetisk.
export const KJENTE: Partial<Record<Gruppe, string[]>> = {
  livssyklus: ["ettarig", "toarig", "flerarig"],
  bruk: ["snittblomst", "torkeblomst", "bed", "krukke", "pollinator", "spiselig"],
  farge: FARGEREKKE,
}

// Kjente verdier i fast rekkefølge, ukjente etter dem, alfabetisk.
const iRekke = (gruppe: Gruppe) => {
  const rekke = KJENTE[gruppe] ?? []
  return (a: string, b: string) => (rekke.indexOf(a) + 1 || 99) - (rekke.indexOf(b) + 1 || 99) || a.localeCompare(b)
}

// Stedet slik det står i adressen: små bokstaver og bindestrek, uten æ, ø og å («Tønsberg» blir «tonsberg»).
export const stedsnokkel = (sted: string) =>
  sted
    .trim()
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/[øö]/g, "o")
    .replace(/å/g, "a")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

const bondene = (d: Droppkort) => (d.bonde ? [d.bonde, ...d.medbonder] : d.medbonder)

export function verdier(d: Droppkort, gruppe: Gruppe): string[] {
  switch (gruppe) {
    case "sted":
      return [...new Set(bondene(d).map((bonde) => stedsnokkel(bonde.sted)))]
    case "livssyklus":
      return d.filter.levetid
    case "bruk":
      return d.filter.bruk
    case "blomst":
      return d.filter.slekter.map((slekt) => slekt.handle)
    case "farge":
      return d.filter.fargegrupper
  }
}

export const passer = (d: Droppkort, valg: Droppvalg, utenom?: Gruppe) =>
  GRUPPER.every(
    (gruppe) => gruppe === utenom || !valg[gruppe].length || verdier(d, gruppe).some((v) => valg[gruppe].includes(v))
  )

export const TOMT_VALG: Droppvalg = { sted: [], livssyklus: [], bruk: [], blomst: [], farge: [] }

// Det som står i adressen. Bare verdier som kan være en nøkkel, og høyst tjue per gruppe. En verdi ingen dropp har,
// blir stående: den gir ingen treff, og den tomme tilstanden sier hva som kan tas bort.
export function lesValg(sok: Record<string, string | string[] | undefined>): Droppvalg {
  const valg = { ...TOMT_VALG }
  for (const gruppe of GRUPPER) {
    const verdi = sok[gruppe]
    const tekst = Array.isArray(verdi) ? verdi.join(",") : (verdi ?? "")
    valg[gruppe] = [...new Set(tekst.split(",").map((v) => v.trim().toLowerCase()))]
      .filter((v) => /^[a-z0-9-]{1,60}$/.test(v))
      .slice(0, 20)
  }
  return valg
}

export const antallValgt = (valg: Droppvalg) => GRUPPER.reduce((sum, gruppe) => sum + valg[gruppe].length, 0)

// Adressen til et utvalg, i fast rekkefølge, så samme utvalg alltid får samme adresse.
export function droppadresseMed(valg: Droppvalg) {
  const sok = new URLSearchParams()
  for (const gruppe of GRUPPER) {
    const verdier = [...valg[gruppe]].sort(iRekke(gruppe))
    if (verdier.length) {
      sok.set(gruppe, verdier.join(","))
    }
  }
  // URLSearchParams skriver kommaet som %2C. Adressen skal kunne leses og deles.
  return sok.size ? `/dropp?${sok.toString().replace(/%2C/g, ",")}` : "/dropp"
}

export const veksle = (valg: Droppvalg, gruppe: Gruppe, verdi: string): Droppvalg => ({
  ...valg,
  [gruppe]: valg[gruppe].includes(verdi) ? valg[gruppe].filter((v) => v !== verdi) : [...valg[gruppe], verdi],
})

// Et valg i filterlinjen. antall er hvor mange dropp man får om man velger det, med valgene i de andre gruppene.
// href slår valget av eller på. hex er prikken på fargene.
export type Valg = { id: string; navn: string; antall: number; valgt: boolean; href: string; hex: string | null }
export type Valggruppe = { gruppe: Gruppe; valg: Valg[] }

// Navnet på en verdi: stedet slik bonden skrev det, slekten slik Medusa ga den, ellers ordet fra meldingene.
export type Navngiver = (gruppe: Gruppe, verdi: string) => string

// Gruppene med valg. En gruppe med færre enn to verdier blant droppene skjules: den kan ikke skille noe. Et valg alle
// droppene har, skjules også. Et valg som står i adressen, vises alltid, så det kan tas bort.
export function valggrupper(alle: Droppkort[], valg: Droppvalg, navn: Navngiver, hex: (verdi: string) => string | null) {
  return GRUPPER.flatMap((gruppe): Valggruppe[] => {
    const finnes = new Set(alle.flatMap((d) => verdier(d, gruppe)))
    if (finnes.size < 2) {
      return []
    }
    const ider = [
      ...[...finnes].filter((id) => valg[gruppe].includes(id) || !alle.every((d) => verdier(d, gruppe).includes(id))),
      ...valg[gruppe].filter((id) => !finnes.has(id)),
    ]
    const ordnet = KJENTE[gruppe]
      ? ider.sort(iRekke(gruppe))
      : ider.sort((a, b) => navn(gruppe, a).localeCompare(navn(gruppe, b)))
    const kandidater = alle.filter((d) => passer(d, valg, gruppe))
    const liste = ordnet.map((id) => ({
      id,
      navn: navn(gruppe, id),
      antall: kandidater.filter((d) => verdier(d, gruppe).includes(id)).length,
      valgt: valg[gruppe].includes(id),
      href: droppadresseMed(veksle(valg, gruppe, id)),
      hex: gruppe === "farge" ? hex(id) : null,
    }))
    // Er alle valgene i gruppen borte fordi alle droppene har dem, er det ingenting å velge.
    return liste.length ? [{ gruppe, valg: liste }] : []
  })
}

// Navnene på stedene og slektene slik de står på droppene.
export function navnFraDroppene(alle: Droppkort[]) {
  const steder = new Map<string, string>()
  const slekter = new Map<string, string>()
  for (const d of alle) {
    for (const bonde of bondene(d)) {
      steder.set(stedsnokkel(bonde.sted), bonde.sted)
    }
    for (const slekt of d.filter.slekter) {
      slekter.set(slekt.handle, slekt.navn)
    }
  }
  return { steder, slekter }
}

// Stedene på kartet: hvert sted med punktet og droppene der som passer de andre valgene. Et sted uten punkt står
// bare i listen ved siden av kartet.
export type Kartsted = {
  id: string
  navn: string
  punkt: Pick<Droppunkt, "lat" | "lon"> | null
  dropp: { handle: string; navn: string; lapp: string }[]
  valgt: boolean
  href: string
}

export function kartsteder(alle: Droppkort[], valg: Droppvalg, steder: Map<string, string>, lapp: (d: Droppkort) => string) {
  const kandidater = alle.filter((d) => passer(d, valg, "sted"))
  return [...steder]
    .sort((a, b) => a[1].localeCompare(b[1]))
    .map(([id, navn]): Kartsted => {
      const punkt = alle.flatMap((d) => d.punkter).find((p) => stedsnokkel(p.sted) === id)
      return {
        id,
        navn,
        punkt: punkt ? { lat: punkt.lat, lon: punkt.lon } : null,
        dropp: kandidater
          .filter((d) => verdier(d, "sted").includes(id))
          .map((d) => ({ handle: d.handle, navn: d.navn, lapp: lapp(d) })),
        valgt: valg.sted.includes(id),
        href: droppadresseMed(veksle(valg, "sted", id)),
      }
    })
}

import { TILBUDSTYPER, Tilbudstype } from "./bondeside-typer"
import type { Fase } from "./typer"

// KARTET OVER BØNDENE (/bonde, docs/kart.md): formen på listen fra Medusa, filteret i adressen og postnumrene.
// Brukes både på serveren (siden lages med filteret fra adressen) og i nettleseren.

export const LAND = ["NO", "SE", "DK"] as const
export type Land = (typeof LAND)[number]
export const erLand = (verdi: unknown): verdi is Land => LAND.includes(verdi as Land)

export type Punkt = { lat: number; lon: number }
// Hvor nøyaktig nålen står: midt i postnummerområdet, midt i kommunen, eller på adressen hun har valgt å vise.
export type Presisjon = "omrade" | "kommune" | "adresse"

// GET /store/bonder: en godkjent bonde. punkt er null uten postnummer, og da står hun bare i listen. adresse er
// gateadressen når hun viser hele adressen under Besøk. dropp er det åpne droppet med den nærmeste fristen.
export type Kartbonde = {
  handle: string
  merke: string
  navn: string
  tittel: string | null
  sted: string
  land: string
  omtale: string | null
  bilde: string | null
  bilde_fokus: string | null
  bilde_zoom: number | null
  adresse: string | null
  punkt: (Punkt & { presisjon: Presisjon }) | null
  tilbudstyper: Tilbudstype[]
  // frist er bestillingsfristen, stenger når droppet lukker for pakking. fase: ordinaer eller sluttsalg.
  dropp: { handle: string; navn: string; frist: string | null; stenger: string | null; fase: Fase | null } | null
}

// FILTERET slik det står i adressen: /bonde?tilbud=selvplukk,kurs&land=SE&apent=1&post=4014.
// Posisjonen fra nettleseren kommer aldri i adressen.
export type Kartfilter = { tilbud: Tilbudstype[]; land: Land | ""; apent: boolean; post: string }

export const TOMT_FILTER: Kartfilter = { tilbud: [], land: "", apent: false, post: "" }

const forste = (verdi: string | string[] | undefined) => (Array.isArray(verdi) ? verdi[0] : verdi) ?? ""

export function lesKartfilter(sok: Record<string, string | string[] | undefined>): Kartfilter {
  const valgt = forste(sok.tilbud).split(",")
  const land = forste(sok.land)
  return {
    tilbud: TILBUDSTYPER.filter((type) => valgt.includes(type)),
    land: erLand(land) ? land : "",
    apent: forste(sok.apent) === "1",
    post: forste(sok.post).slice(0, 12),
  }
}

// Adressen til filteret, i fast rekkefølge, så samme utvalg alltid får samme adresse. Postnummeret er bare med når
// det er funnet.
export function kartadresse(filter: Kartfilter, medPost: boolean) {
  const sok = new URLSearchParams()
  if (filter.tilbud.length) {
    sok.set("tilbud", TILBUDSTYPER.filter((type) => filter.tilbud.includes(type)).join(","))
  }
  if (filter.land) {
    sok.set("land", filter.land)
  }
  if (filter.apent) {
    sok.set("apent", "1")
  }
  if (medPost && filter.post.trim()) {
    sok.set("post", filter.post.replace(/\s/g, ""))
  }
  // URLSearchParams skriver kommaet som %2C. Adressen skal kunne leses og deles slik skissen viser den.
  return sok.size ? `/bonde?${sok.toString().replace(/%2C/g, ",")}` : "/bonde"
}

export type Postnummer = { land: Land; nr: string }

// Et postnummer kunden skriver: fem siffer er svensk, fire er norsk, eller dansk når Danmark er valgt eller det står
// DK foran. Når butikken får .se og .dk, følger landet domenet i stedet (docs/kart.md).
export function tolkPostnummer(tekst: string, valgtLand: Land | ""): Postnummer | null {
  const t = tekst.trim().toUpperCase().replace(/\s/g, "")
  const svensk = t.match(/^(?:SE-?)?(\d{5})$/)
  if (svensk) {
    return { land: "SE", nr: svensk[1] }
  }
  const dansk = t.match(/^DK-?(\d{4})$/) ?? (valgtLand === "DK" ? t.match(/^(\d{4})$/) : null)
  if (dansk) {
    return { land: "DK", nr: dansk[1] }
  }
  const norsk = t.match(/^(?:NO-?)?(\d{4})$/)
  return norsk ? { land: "NO", nr: norsk[1] } : null
}

// Svenske postnumre skrives «111 22».
export const visPostnummer = ({ land, nr }: Postnummer) => (land === "SE" ? `${nr.slice(0, 3)} ${nr.slice(3)}` : nr)

// Avstanden i luftlinje i kilometer (haversine).
export function avstandKm(a: Punkt, b: Punkt) {
  const r = Math.PI / 180
  const dLat = (b.lat - a.lat) * r
  const dLon = (b.lon - a.lon) * r
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

// «1 km» under halvannen, hele kilometer under hundre, ellers rundet til nærmeste ti.
export const visKm = (km: number) =>
  km < 1.5 ? "1 km" : km < 100 ? `${Math.round(km)} km` : `${Math.round(km / 10) * 10} km`

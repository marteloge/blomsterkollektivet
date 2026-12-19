import { Biblioteksbilde } from "@lib/bk/typer"

// Navnene på verdiene i plantebiblioteket, slik de vises. Nøklene er verdiene API-et bruker.
// Rekkefølgen er rekkefølgen filtrene vises i.

export const FARGER: Record<string, string> = {
  hvit: "Hvit",
  gul: "Gul",
  oransje: "Oransje",
  rosa: "Rosa",
  rod: "Rød",
  lilla: "Lilla",
  bla: "Blå",
  gronn: "Grønn",
  brun: "Brun",
  svart: "Svart",
}

export const LEVETIDER: Record<string, string> = {
  ettarig: "Ettårig",
  toarig: "Toårig",
  flerarig: "Flerårig",
}

export const BRUK: Record<string, string> = {
  snittblomst: "Snittblomst",
  torkeblomst: "Tørkeblomst",
  bed: "Bed",
  krukke: "Krukke",
  pollinator: "Pollinatorvennlig",
  spiselig: "Spiselig",
}

export const LYS: Record<string, string> = {
  sol: "Sol",
  halvskygge: "Halvskygge",
  skygge: "Skygge",
}

// Midt i en setning skrives månedene med liten bokstav. Indeks 0 er januar.
export const MANEDER = [
  "januar",
  "februar",
  "mars",
  "april",
  "mai",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "desember",
]

// Oppslagene er vanlige objekter, så «constructor» og lignende må ikke telle som en kjent verdi.
export const kjent = (tabell: Record<string, string>, verdi: string) =>
  Object.prototype.hasOwnProperty.call(tabell, verdi)

// Ukjente verdier vises som de er, så en ny verdi i API-et ikke forsvinner.
export const navnPa = (tabell: Record<string, string>, verdi: string) => (kjent(tabell, verdi) ? tabell[verdi] : verdi)

// «6–7 cm», «6 cm» når bare den ene grensen er satt eller de er like.
export const cm = (min: number | null, max: number | null) => {
  if (min === null && max === null) {
    return null
  }
  if (min === null || max === null || min === max) {
    return `${min ?? max} cm`
  }
  return `${min}–${max} cm`
}

// Samme mål i en setning: «fra 6 til 7 cm», eller «6 cm».
export const cmISetning = (min: number | null, max: number | null) =>
  min !== null && max !== null && min !== max ? `fra ${min} til ${max} cm` : cm(min, max)

// «juli–september», «juli» når bare den ene måneden er satt eller de er like.
export const maneder = (fra: number | null, til: number | null) => {
  const forste = fra === null ? null : MANEDER[fra - 1]
  const siste = til === null ? null : MANEDER[til - 1]
  if (!forste || !siste || forste === siste) {
    return forste ?? siste ?? null
  }
  return `${forste}–${siste}`
}

// «a, b og c».
const liste = new Intl.ListFormat("nb", { type: "conjunction" })
export const somListe = (ord: string[]) => liste.format(ord)

// Artens norske navn står med liten bokstav midt i en setning, som andre plantenavn. Uten norsk navn brukes det latinske.
export const artsnavnMidt = (art: { norsk_navn: string | null; latinsk_navn: string }) =>
  art.norsk_navn?.toLowerCase() ?? art.latinsk_navn

// «sørgeskabiosa (Scabiosa atropurpurea)», eller bare det latinske navnet.
export const artsnavnHelt = (art: { norsk_navn: string | null; latinsk_navn: string }) =>
  art.norsk_navn ? `${art.norsk_navn.toLowerCase()} (${art.latinsk_navn})` : art.latinsk_navn

// Det første bildet med rollen, etter rekkefølgen bonden eller redaktøren har satt.
export const bildeMedRolle = (bilder: Biblioteksbilde[], rolle: "stilker" | "portrett") =>
  bilder.filter((bilde) => bilde.rolle === rolle).sort((a, b) => a.rekkefolge - b.rekkefolge)[0] ?? null

export const stilkerAlt = (navn: string) => `Tre stilker av ${navn}`
export const portrettAlt = (navn: string) => `Blomsterhodet til ${navn}`

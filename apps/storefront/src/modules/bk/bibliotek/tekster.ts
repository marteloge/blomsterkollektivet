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

// Det første bildet med rollen, etter rekkefølgen bonden eller redaktøren har satt.
export const bildeMedRolle = (bilder: Biblioteksbilde[], rolle: "stilker" | "portrett") =>
  bilder.filter((bilde) => bilde.rolle === rolle).sort((a, b) => a.rekkefolge - b.rekkefolge)[0] ?? null

export const stilkerAlt = (navn: string) => `Tre stilker av ${navn}`
export const portrettAlt = (navn: string) => `Blomsterhodet til ${navn}`

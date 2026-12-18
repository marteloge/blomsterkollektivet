import { FARGER, kjent, LEVETIDER } from "./tekster"

// Søket i plantebiblioteket står i adressen, så det kan deles, lagres og brukes uten JavaScript.
// Brukes både på serveren og i søkefeltet.

export const PER_SIDE = 24

export type Soketilstand = {
  q: string
  // Flere farger kan være valgt. API-et gir sorter som har minst én av dem.
  farge: string[]
  // Serie og levetid tar bare én verdi i API-et.
  serie: string | null
  levetid: string | null
  side: number
}

export type Sokeparametre = Record<string, string | string[] | undefined>

const forste = (verdi: string | string[] | undefined) => (Array.isArray(verdi) ? verdi[0] : verdi)?.trim() ?? ""

// Adressen kommer fra hvem som helst. Farge og levetid som API-et ikke kjenner, gir feil der, så de luker vi bort her.
export const lesSok = (parametre: Sokeparametre): Soketilstand => {
  const farge = forste(parametre.farge)
    .split(",")
    .map((verdi) => verdi.trim())
    .filter((verdi) => kjent(FARGER, verdi))
  const levetid = forste(parametre.levetid)
  const side = Number(forste(parametre.side))
  return {
    q: forste(parametre.q),
    farge: Array.from(new Set(farge)),
    serie: forste(parametre.serie) || null,
    levetid: kjent(LEVETIDER, levetid) ? levetid : null,
    side: Number.isInteger(side) && side > 1 ? side : 1,
  }
}

// Filtrene som parametre, uten søketeksten og siden. Søkefeltet tar dem med som skjulte felt.
export const filterparametre = (tilstand: Soketilstand) => {
  const parametre: Record<string, string> = {}
  if (tilstand.farge.length) {
    parametre.farge = tilstand.farge.join(",")
  }
  if (tilstand.serie) {
    parametre.serie = tilstand.serie
  }
  if (tilstand.levetid) {
    parametre.levetid = tilstand.levetid
  }
  return parametre
}

export const adresse = (tilstand: Soketilstand) => {
  const parametre = new URLSearchParams()
  if (tilstand.q) {
    parametre.set("q", tilstand.q)
  }
  for (const [navn, verdi] of Object.entries(filterparametre(tilstand))) {
    parametre.set(navn, verdi)
  }
  if (tilstand.side > 1) {
    parametre.set("side", String(tilstand.side))
  }
  const tekst = parametre.toString()
  return tekst ? `/blomst?${tekst}` : "/blomst"
}

// Et nytt filter gir nye treff, så man begynner på første side igjen.
export const medFarge = (tilstand: Soketilstand, farge: string) =>
  adresse({
    ...tilstand,
    farge: tilstand.farge.includes(farge) ? tilstand.farge.filter((f) => f !== farge) : [...tilstand.farge, farge],
    side: 1,
  })

export const medSerie = (tilstand: Soketilstand, serie: string) =>
  adresse({ ...tilstand, serie: tilstand.serie === serie ? null : serie, side: 1 })

export const medLevetid = (tilstand: Soketilstand, levetid: string) =>
  adresse({ ...tilstand, levetid: tilstand.levetid === levetid ? null : levetid, side: 1 })

export const harValg = (tilstand: Soketilstand) =>
  Boolean(tilstand.q || tilstand.farge.length || tilstand.serie || tilstand.levetid)

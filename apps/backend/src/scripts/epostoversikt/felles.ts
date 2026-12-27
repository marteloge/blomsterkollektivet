import type { MedusaContainer } from "@medusajs/framework/types"

// E-POSTOVERSIKTEN (src/scripts/epostoversikt.ts): hver e-post butikken kan sende, tegnet med den ekte koden.
// En scene er én e-post slik én mottaker får den. Scenene ligger i filene ved siden av denne, én fil per bolk.

// Hvem e-posten går til. Oversikten er delt inn etter dette.
export type Gruppe = "kunden" | "folgerne" | "bonden" | "marte"

// En e-post slik den ble gitt til varslene, før Resend. Mottakeren er med, men skrives aldri i oversikten.
export type Fanget = {
  mal: string
  til: string
  ingenSvar: boolean
  avsendernavn: string | null
  svarTil: string | null
  emne: string
  html: string
  tekst: string | null
  headers: Record<string, string> | null
}

export type Hjelp = {
  // E-postene fanget så langt i denne scenen.
  fanget: () => Fanget[]
  // Venter til scenen har fanget minst så mange, for kall som sender etter at de har svart.
  vent: (antall?: number, ms?: number) => Promise<void>
  // Leser fra databasen. Scenene skal lese, ikke skrive: trenger en e-post en tilstand som ikke finnes i
  // testdataene, bygges inndataene i minnet fra rader som finnes.
  sql: <T = Record<string, unknown>>(sporring: string, verdier?: unknown[]) => Promise<T[]>
}

export type Scene = {
  // Unik, med navnet på filen først: «bestilling-kvittering».
  id: string
  // Det Marte ville kalt e-posten: «Kvittering».
  navn: string
  gruppe: Gruppe
  // Én setning om når den sendes, i vanlig norsk: «Rett etter at kunden har betalt.»
  nar: string
  // Filen e-posten lages i, fra apps/backend/src: «lib/epost/ordre.ts».
  fil: string
  // Sender kallet flere e-poster (kvittering til kunden og beskjed til bonden), beholdes bare denne malen:
  // første argument til sendEpost, som «kvittering for bestilling».
  mal?: string
  kjor: (container: MedusaContainer, h: Hjelp) => Promise<void>
}

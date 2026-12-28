import type { Ordrestatus } from "./ordre-typer"

// HENT SELV, slik Medusa gir det til bonden (apps/backend/src/workflows/dropp/hentested.ts og lesHenteliste i
// apps/backend/src/lib/ordre.ts).

export type Hentested = {
  id: string
  navn: string
  adresse: string
  postnummer: string
  poststed: string
  merknad: string | null
  aktiv: boolean
}

// GET /store/bonde/dropp/:handle/hentested: bondens eget sted i droppet, adressen fra profilen til skjemaet, og hvor
// mange bestillinger som hentes der. Når noen har valgt stedet, kan bare merknaden endres.
export type Hentestedvisning = {
  dropp: { id: string; handle: string; navn: string; status: string }
  hovedbonde: { merke: string }
  rolle: "hovedbonde" | "medbonde"
  hentested: Hentested | null
  standard: { navn: string; adresse: string; postnummer: string; poststed: string }
  valgt: number
}

// GET /store/bonde/dropp/:handle/henteliste: det som skal hentes hos bonden. Ikke e-post og ikke beløp.
export type Henteliste = {
  dropp: { id: string; handle: string; navn: string; sendes: string }
  hovedbonde: { merke: string; er_du: boolean }
  hentested: Omit<Hentested, "aktiv">
  ordre: {
    id: string
    nummer: number
    status: Ordrestatus
    navn: string
    telefon: string | null
    linjer: { navn: string; type: "sort" | "pakke"; antall: number; plugger: number }[]
    plugger: number
    sendt_at: string | null
    hentet_at: string | null
    tillegg: { nummer: number }[]
  }[]
}

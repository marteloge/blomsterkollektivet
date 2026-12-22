import type { Brett } from "./typer"

// Svarene fra kassens ruter i Medusa (apps/backend/src/api/store/brett/[id]/kasse, /store/bestilling/[id]).
// Beløpene er Medusas, i kroner med merverdiavgift. Butikken regner ingenting selv.

export type Kassesum = {
  // Varene før rabatt, rabatten, frakten, merverdiavgiften som er med i summen, og det som skal betales.
  varer: number
  rabatt: number
  frakt: number
  mva: number
  total: number
}

export type Leveringsadresse = {
  fornavn: string
  etternavn: string
  adresse: string
  postnummer: string
  poststed: string
  telefon: string | null
}

// GET /store/brett/:id/kasse. Selgeren uten gateadresse: den står bare i kvitteringen.
export type Kasse = {
  brett: Brett
  dropp: { handle: string; navn: string; sendes: string; frakt: number; kan_bestilles: boolean }
  selger: {
    handle: string
    merke: string
    navn: string
    sted: string
    bilde: string | null
    bilde_fokus: string | null
    bilde_zoom: number | null
    firmanavn: string | null
    orgnr: string | null
    poststed: string | null
    epost: string | null
  } | null
  kunde: { epost: string | null; innlogget: boolean; adresse: Leveringsadresse | null; melding: string | null }
  // Adressen, e-posten og frakten er lagt inn. Da er sum det som skal betales.
  klar: boolean
  region_id: string
  sum: Kassesum
  // Leverandøren betalingen er startet hos, hvis den er startet.
  betaling: string | null
}

// Selgeren slik hun sto i profilen da kunden bestilte.
export type Ordreselger = {
  handle: string
  merke: string
  navn: string
  sted: string
  firmanavn: string | null
  orgnr: string | null
  adresse: string | null
  postnummer: string | null
  poststed: string | null
  epost: string | null
  telefon: string | null
}

// GET /store/bestilling/:id
export type Kvittering = {
  id: string
  nummer: string
  epost: string | null
  lagt_inn: string
  test: boolean
  status: "betalt" | "pakket" | "sendt" | "refundert"
  sporingsnummer: string | null
  linjer: { vare_id: string | null; navn: string; type: "sort" | "pakke"; antall: number; plugger: number; sum: number }[]
  plugger: number
  sum: Kassesum
  adresse: Leveringsadresse | null
  dropp: { handle: string; navn: string; sendes: string }
  selger: Ordreselger | null
  bonde: { bilde: string | null; bilde_fokus: string | null; bilde_zoom: number | null }
  vilkar: { versjon: string | null; godtatt_at: string | null }
}

export type Kassesvar = { feil: string } | undefined

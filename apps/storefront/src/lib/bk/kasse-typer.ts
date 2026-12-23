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
  // Bestillingen brettet legges til på. Da er adressen bestillingens, og det er ingen ny frakt.
  tillegg: { nummer: number } | null
  // Brettet var et tillegg, men bestillingen kan ikke legges til på lenger. Det er en ny bestilling, med frakt.
  tillegg_stengt: boolean
  // Den innloggede kunden har alt en åpen bestilling i droppet, og brettet er ikke gjort til et tillegg til den ennå.
  apen_bestilling: { id: string } | null
  // medbonder: bøndene som selger sammen med selgeren. De står der droppet nevnes («Scoop fra …»), ikke som selger.
  dropp: {
    handle: string
    navn: string
    sendes: string
    frakt: number
    kan_bestilles: boolean
    medbonder: { handle: string; merke: string }[]
  }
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
  // varsel: kunden har sagt ja til e-post om at det er kommet mer i droppet, og om at det snart stenger.
  kunde: { epost: string | null; innlogget: boolean; adresse: Leveringsadresse | null; melding: string | null; varsel: boolean }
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
  // Det kunden har lagt til på bestillingen senere. Linjene og summen over har det med.
  tillegg: { nummer: string; lagt_inn: string; plugger: number; total: number }[]
  // Droppet er åpent og bestillingen er ikke pakket: hun kan legge til flere plugger uten ny frakt.
  kan_legge_til: boolean
  droppvarsel: boolean
  // Nummeret på tillegget lenken gjaldt, når siden er åpnet rett etter at det ble lagt til.
  lagt_til: string | null
  adresse: Leveringsadresse | null
  dropp: { handle: string; navn: string; sendes: string; medbonder: { handle: string; merke: string }[] }
  selger: Ordreselger | null
  bonde: { bilde: string | null; bilde_fokus: string | null; bilde_zoom: number | null }
  vilkar: { versjon: string | null; godtatt_at: string | null }
}

export type Kassesvar = { feil: string } | undefined

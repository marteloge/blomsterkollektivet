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

// Et sted kunden kan hente hos i stedet for å få pluggene sendt (apps/backend/src/lib/hentested.ts).
export type Hentested = {
  id: string
  navn: string
  adresse: string
  postnummer: string
  poststed: string
  // «Slik finner du fram». Valgfri.
  merknad: string | null
}

// GET /store/brett/:id/kasse. Selgeren uten gateadresse: den står bare i kvitteringen.
export type Kasse = {
  brett: Brett
  // Bestillingen brettet legges til på. Da er adressen bestillingens, og det er ingen ny frakt. Hentes bestillingen,
  // står stedet her, og tillegget hentes der.
  tillegg: { nummer: number; henting: Hentested | null } | null
  // Stedene kunden kan hente hos. Tom når droppet ikke har noen: da er kassen som før, med bare sending.
  hentesteder: Hentested[]
  // Id-en til hentestedet kunden har valgt. Null når pakken sendes.
  henting: string | null
  // Kunden valgte et hentested som er slått av eller tatt ut. Adressen på brettet er stedets, ikke hennes.
  henting_borte: boolean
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
    // Bestillingsfristen og når droppet lukker for pakking. Fasen er «ordinaer» før fristen og «sluttsalg» etter.
    frist_at: string | null
    stenger_at: string | null
    fase: "ordinaer" | "sluttsalg" | null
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
    // Registrert i Merverdiavgiftsregisteret. Bare da står merverdiavgiften.
    mva_registrert: boolean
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
  // Bonden kan ta imot betalingen (med kort: kontoen hos Stripe er koblet til og godkjent).
  kan_ta_betalt: boolean
  // Det Stripes kortfelt trenger: den publiserbare nøkkelen, bondens konto og summen i øre. Null uten kort.
  kort: Kortfelt | null
}

export type Kortfelt = { nokkel: string; konto: string; belop_ore: number; test: boolean }

// Hvordan ordren er betalt. Kortmerket og de fire siste sifrene kommer fra Stripe. lommebok er «Apple Pay» eller
// «Google Pay» når kortet lå der, og da vises navnet på lommeboken i stedet for sifrene.
export type Betalingsmate =
  | { mate: "kort"; merke: string | null; siste4: string | null; lommebok: string | null; test: boolean }
  | { mate: "manuell" }

// Selgeren slik hun sto i profilen da kunden bestilte.
export type Ordreselger = {
  handle: string
  merke: string
  navn: string
  sted: string
  firmanavn: string | null
  orgnr: string | null
  // Registrert i Merverdiavgiftsregisteret da kunden bestilte. Bare da står merverdiavgiften og «MVA».
  mva_registrert: boolean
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
  betaling: Betalingsmate | null
  // Rabattkodene bonden sendte ut i sluttsalget, med det hver ga. En bestilling med tillegg kan ha flere.
  // Rabatten i sum er mengderabatten og kodene til sammen.
  rabattkoder: { kode: string; prosent: number; belop: number }[]
  // Fasen da kunden betalte, og fristen da. I sluttsalget er bestillingen bindende.
  fase: "ordinaer" | "sluttsalg"
  frist_at: string | null
  status: "betalt" | "pakket" | "sendt" | "refundert"
  sporingsnummer: string | null
  // Hentestedet når kunden henter selv. Adressen er da stedets, og «sendt» betyr klar til henting.
  henting: Hentested | null
  hentet_at: string | null
  linjer: { vare_id: string | null; navn: string; type: "sort" | "pakke"; antall: number; plugger: number; sum: number }[]
  plugger: number
  sum: Kassesum
  // Det kunden har lagt til på bestillingen senere. Linjene og summen over har det med.
  // Hvert med sin egen betaling: et tillegg kan være betalt med et annet kort.
  tillegg: { nummer: string; lagt_inn: string; plugger: number; total: number; betaling: Betalingsmate | null }[]
  // Droppet er åpent og bestillingen er ikke pakket: hun kan legge til flere plugger uten ny frakt.
  kan_legge_til: boolean
  droppvarsel: boolean
  // Nummeret på tillegget lenken gjaldt, når siden er åpnet rett etter at det ble lagt til.
  lagt_til: string | null
  adresse: Leveringsadresse | null
  dropp: {
    handle: string
    navn: string
    sendes: string
    frist_at: string | null
    stenger_at: string | null
    medbonder: { handle: string; merke: string }[]
  }
  selger: Ordreselger | null
  bonde: { bilde: string | null; bilde_fokus: string | null; bilde_zoom: number | null }
  vilkar: { versjon: string | null; godtatt_at: string | null }
}

export type Kassesvar = { feil: string } | undefined

// Svaret når kunden trykker «Bestill og betal» med kort, eller når bestillingen fullføres etter kortet.
// kode sier hva som stoppet, så kassen kan velge riktig melding og om knappen skal virke igjen:
//   endret    summen er endret, ingenting er laget hos Stripe
//   stengt    droppet stengte
//   ikke_klar bonden kan ikke ta imot kort
//   stoppet   noe annet i brettet (utsolgt, rabattkoden), med meldingen fra Medusa
// reservert: kortet var reservert, og reservasjonen er kansellert. Ingenting er trukket.
export type Kortsvar =
  | { client_secret: string }
  | { feil: string; kode: "endret" | "stengt" | "ikke_klar" | "stoppet"; reservert: boolean; sum?: number }

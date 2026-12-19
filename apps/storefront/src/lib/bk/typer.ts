// Svarene fra Blomsterkollektivets egne ruter i Medusa (apps/backend/src/api/store).
// Beløp er i kroner, med merverdiavgift.

export type Bilde = {
  url: string
  alt: string | null
  kreditering: string | null
  rettighet: "eget" | "tillatelse" | "uavklart"
  ki_generert: boolean
}

export type Bonde = {
  handle: string
  merke: string
  navn: string
  sted: string
  omtale: string | null
  bilde: string | null
  bilde_fokus: string | null
  bilde_zoom: number | null
  instagram: string | null
}

export type Droppstatus = "planlagt" | "kommer" | "apent" | "pakkes" | "sendt"

// GET /store/bonde/meg: bonden den innloggede kontoen hører til.
export type MinBonde = Bonde & {
  status: "soknad" | "godkjent" | "avvist"
  dropp: {
    handle: string
    navn: string
    status: Droppstatus
    apner_at: string | null
    frist_at: string | null
    sendes: string
  }[]
}

type Dropphode = {
  handle: string
  navn: string
  ingress: string
  status: Droppstatus
  apner_at: string | null
  frist_at: string | null
  sendes: string
  tagger: string[]
  levering: string[]
  bonde: Bonde | null
}

// GET /store/dropp: droppene på forsiden.
export type Droppkort = Dropphode & {
  hoder: { navn: string; om: string; portrett: Bilde | null }[]
}

export type Droppsort = {
  id: string
  navn: string
  fullt_navn: string
  farge: string | null
  serie: string | null
  serieomtale: string | null
  art: { handle: string; latinsk_navn: string; norsk_navn: string | null }
  sort: string
  portrett: Bilde | null
  stilker: Bilde | null
  pris: number
  igjen: number
  med_i_rabatt: boolean
}

export type Dropppakke = {
  id: string
  navn: string
  tekst: string | null
  pris: number
  plugger: number
  igjen: number
  innhold: { vare_id: string; antall: number }[]
}

// GET /store/dropp/:handle: droppsiden.
export type Dropp = Dropphode & {
  // Åpent, og fristen er ikke ute. Medusa avgjør det, og nekter bestillinger ellers.
  kan_bestilles: boolean
  enhet: number
  frakt: number
  toppbilde: { url: string; fokus: string | null; speilet: boolean; ki_generert: boolean } | null
  rabattrinn: { fra: number; prosent: number }[]
  sorter: Droppsort[]
  pakker: Dropppakke[]
}

// Brettet: kundens handlekurv i ett dropp. For en sort er antall plugger, for en pakke antall pakker.
export type Brett = {
  id: string
  dropp: string
  linjer: { vare_id: string; type: "sort" | "pakke"; antall: number; plugger: number; sum: number; a_betale: number }[]
  plugger: number
  pakker: number
  rabatt: {
    // Pluggene som er med i rabatten.
    teller: number
    prosent: number
    belop: number
    neste: { fra: number; prosent: number; mangler: number } | null
  }
  sum: number
  frakt: number
  a_betale: number
}

// Plantebiblioteket.
export type Biblioteksbilde = Bilde & { rolle: string; rekkefolge: number }

export type Sorttreff = {
  id: string
  handle: string
  navn: string
  fullt_navn: string
  farge: string | null
  fargegrupper: string[]
  blomst_cm_min: number | null
  blomst_cm_max: number | null
  egenskaper: string[]
  art: { handle: string; latinsk_navn: string; norsk_navn: string | null; levetid: string }
  serie: { handle: string; navn: string } | null
  bilder: Biblioteksbilde[]
}

export type Fasett = { type: string; values: { value: string; count: number }[] }

// GET /store/plantebibliotek/sorter
export type Sokesvar = {
  sorter: Sorttreff[]
  count: number
  offset: number
  limit: number
  facets: Partial<Record<"fargegrupper" | "levetid" | "bruk" | "serie", Fasett>>
}

export type SelgesI = {
  dropp: string
  navn: string
  status: Droppstatus
  sendes: string
  frist_at: string | null
  apner_at: string | null
  bonde: { handle: string; merke: string } | null
}

// GET /store/plantebibliotek/arter/:art/:sort
export type Sortoppslag = {
  id: string
  handle: string
  navn: string
  fullt_navn: string
  andre_navn: string[]
  farge: string | null
  fargegrupper: string[]
  blomst_cm_min: number | null
  blomst_cm_max: number | null
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  egenskaper: string[]
  omtale: string | null
  art: Record<string, unknown> & {
    handle: string
    latinsk_navn: string
    norsk_navn: string | null
    familie: string | null
    levetid: string
    bruk: string[]
    omtale: string | null
  }
  serie: { handle: string; navn: string; omtale: string | null; foredler: string | null } | null
  bilder: Biblioteksbilde[]
  selges_i: SelgesI[]
}

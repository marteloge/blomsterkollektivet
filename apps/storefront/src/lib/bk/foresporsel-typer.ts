// FORESPØRSLENE (/foresporsel og konteksten i /admin/innboks). Formene er de samme som i Medusa: src/lib/foresporsel.ts og
// src/workflows/foresporsel/skjema.ts i backend. Valgene står i @modules/bk/foresporsel/valg.ts.

// Svarene fra trinn 1 og filteret.
export type Svar = {
  anledning: string
  dato: string
  fleksibel: boolean
  sted: string
  levering: string[]
  avstand: number
  produkter: string[]
  farger: string[]
  blomster: string[]
  budsjett: string
  tekst: string
  usproytet: boolean
}

// En lapp på bondekortet: hvorfor hun passer, eller hva som ikke passer (foresporsel.lapp.<kode>).
export type Lapp = { kode: string; liste?: string[]; sted?: string }

export type Kandidat = {
  handle: string
  merke: string
  navn: string
  sted: string
  bilde: string | null
  bilde_fokus: string | null
  bilde_zoom: number | null
  // «dag», «to» eller «uke», fra «Ta kontakt» på siden hennes.
  svartid: string
  // Avstanden i luftlinje fra stedet kunden skrev, eller null når den ikke kan regnes.
  km: number | null
  passer: boolean
  treff: Lapp[]
  mangler: Lapp[]
}

export type Blomstvalg = { handle: string; navn: string; bilde: string | null }

export type Kandidater = { sted: { navn: string } | null; bonder: Kandidat[]; blomster: Blomstvalg[] }

export type Mottakerstatus = "sendt" | "lest" | "svart" | "avslatt"

// Én forespørsel slik bonden ser den, i konteksten ved siden av samtalen.
export type Innboksrad = {
  id: string
  status: Mottakerstatus
  lest_at: string | null
  besvart_at: string | null
  sendt_at: string
  anledning: string
  dato: string | null
  fleksibel: boolean
  sted: string
  levering: string[]
  produkter: string[]
  farger: string[]
  blomster: string[]
  budsjett: string | null
  tekst: string | null
  usproytet: boolean
  navn: string
  epost: string
  telefon: string | null
  andre: number
}

// Det bonden tar av oppdrag (/admin/profil). farger og svartid kan hun ikke endre her.
export type Oppdrag = {
  foresporsler: boolean
  anledninger: string[]
  produkter: string[]
  henting: boolean
  leveringsradius_km: number
  sender_med_posten: "nei" | "plugger" | "ja"
  sproyter: "nei" | "delvis" | "ja" | null
}

export type Oppdragsvisning = Oppdrag & { farger: string[]; svartid: string }

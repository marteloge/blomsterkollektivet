// MEDBØNDER OG FORDELINGSNØKKEL i et dropp, slik Medusa gir dem (apps/backend/src/workflows/dropp/fordeling.ts).
// Bøndene står med adressen sin (handle). Beløpene er i kroner.

type Bondenavn = { handle: string; merke: string }

// GET /store/bonde/dropp/:handle/fordeling: bare for hovedbonden. lager er pluggene av sorten i droppet: det som står
// på lageret, og det som alt er pakket. hovedbonde er resten etter medbøndene.
export type Fordeling = {
  dropp: { handle: string; navn: string; status: string }
  hovedbonde: Bondenavn
  medbonder: Bondenavn[]
  sorter: { vare_id: string; navn: string; lager: number; hovedbonde: number; andeler: Record<string, number> }[]
}

// POST /store/bonde/dropp/:handle/fordeling: hele fordelingen på én gang.
export type Fordelingsinnsending = {
  medbonder: string[]
  andeler: { vare_id: string; bonde: string; antall: number }[]
}

// GET /store/bonde/dropp/:handle/rapport: for hovedbonden og medbøndene. Hovedbonden står først i bonder og totalt.
export type Fordelingsrapport = {
  dropp: { handle: string; navn: string; status: string }
  rolle: "hovedbonde" | "medbonde"
  bonder: (Bondenavn & { hovedbonde: boolean })[]
  sorter: {
    vare_id: string
    navn: string
    lager: number
    solgt: number
    omsetning: number
    bonder: { handle: string; antall: number; andel: number; belop: number }[]
  }[]
  totalt: (Bondenavn & { belop: number; plattform: number | null })[]
  omsetning: number
  ufordelt: number
  frakt: number
  plattform: number | null
  plattform_prosent: number | null
  ordre: number
  refundert: number
}

// GET /store/bonde/medbonde: droppene til andre der bonden er medbonde.
export type Medbondedropp = {
  handle: string
  navn: string
  status: string
  sendes: string
  hovedbonde: Bondenavn | null
}

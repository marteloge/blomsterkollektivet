// MEDBØNDER OG FORDELING i et dropp, slik Medusa gir dem (apps/backend/src/workflows/dropp/fordeling.ts).
// Bøndene står med adressen sin (handle). Beløpene er i kroner.
// Hver sort har én eier, eller er felles: eier er adressen til medbonden som la den inn, felles er satt av
// hovedbonden, og en sort uten noen av delene er hovedbondens. En felles sort deles etter medbøndenes prosent.

type Bondenavn = { handle: string; merke: string }

// GET /store/bonde/dropp/:handle/fordeling: bare for hovedbonden. lager er pluggene av sorten i droppet: det som står
// på lageret, og det som alt er pakket. prosent er medbondens del av de felles sortene. Hovedbonden har resten.
export type Fordeling = {
  dropp: { handle: string; navn: string; status: string }
  hovedbonde: Bondenavn
  medbonder: (Bondenavn & { prosent: number })[]
  sorter: { vare_id: string; navn: string; lager: number; eier: string | null; felles: boolean }[]
}

// POST /store/bonde/dropp/:handle/fordeling: hele fordelingen på én gang. felles er vare-id-ene til sortene som deles.
export type Fordelingsinnsending = {
  medbonder: { bonde: string; prosent: number }[]
  felles: string[]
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
    eier: string | null
    felles: boolean
    bonder: { handle: string; andel: number; belop: number }[]
  }[]
  totalt: (Bondenavn & { belop: number; plattform: number | null })[]
  omsetning: number
  ufordelt: number
  frakt: number
  plattform: number | null
  plattform_prosent: number | null
  ordre: number
  refundert: number
  // Betalt tilbake på bestillinger som ikke er helt refundert. Ikke trukket fra noen bonde.
  delvis_refundert: number
}

// GET /store/bonde/medbonde: droppene til andre der bonden er medbonde.
export type Medbondedropp = {
  handle: string
  navn: string
  status: string
  sendes: string
  hovedbonde: Bondenavn | null
}

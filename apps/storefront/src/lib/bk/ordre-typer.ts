// Bestillingene i et dropp, slik bonden ser dem (apps/backend/src/lib/ordre.ts). Kundens e-post er aldri med.

export type Ordrestatus = "betalt" | "pakket" | "sendt" | "refundert"

export type Bondeordre = {
  id: string
  nummer: number
  dato: string
  status: Ordrestatus
  linjer: { vare_id: string | null; navn: string; type: "sort" | "pakke"; antall: number; plugger: number }[]
  plugger: number
  sum: number
  navn: string
  adresse: string
  postnummer: string
  poststed: string
  telefon: string | null
  melding: string | null
  sporingsnummer: string | null
  sendt_at: string | null
  // Hentestedet når kunden henter selv. Adressen over er da stedets, og «sendt» betyr klar til henting.
  henting: { id: string; navn: string; adresse: string; postnummer: string; poststed: string; merknad: string | null } | null
  hentet_at: string | null
  // Det kunden har lagt til på bestillingen senere. Linjene og summen over har det med, og alt går i én pakke.
  tillegg: { id: string; nummer: number; dato: string; plugger: number; sum: number }[]
  // Kortbetalingene som er trukket, én per ordre i bestillingen (bestillingen og tilleggene), i kroner. id er ordren.
  // andel er Blomsterkollektivets andel av betalingen, 0 når bonden ikke betaler andel.
  betalinger: Kortbetaling[]
}

export type Kortbetaling = { id: string; nummer: number; trukket: number; refundert: number; andel: number }

export type Ordredropp = { id: string; handle: string; navn: string; sendes: string; status: string }

export type Droppordre = { dropp: Ordredropp; ordre: Bondeordre[] }

export type Plukkrad = { navn: string; totalt: number; igjen: number }

export type Pakkeliste = { dropp: Ordredropp; plukkliste: Plukkrad[]; pakkeliste: Bondeordre[] }

// Kundens egne bestillinger på Min side (GET /store/konto/bestillinger).
export type Kundeordre = {
  id: string
  nummer: string
  dato: string
  status: Ordrestatus
  total: number
  plugger: number
  dropp: { handle: string; navn: string; sendes: string }
  // Selgeren, og merkene til bøndene som selger sammen med selgeren i droppet.
  merke: string
  medbonder: string[]
  sporingsnummer: string | null
  sendt_at: string | null
  // Hentes den, er «sendt» klar til henting.
  henting: { navn: string; poststed: string } | null
  hentet_at: string | null
}

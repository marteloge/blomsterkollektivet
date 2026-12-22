import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import {
  type Bondedata,
  type Hendelsesdata,
  type Pameldingsdata,
  sendAvlyst,
  sendNyTid,
} from "../../lib/epost/pamelding"
import {
  erGang,
  gangMedNummer,
  gangnummer,
  type Gjentagelse,
  iOslo,
  lesBondenTil,
  lesPameldingRader,
  pameldingService,
} from "../../lib/pamelding"

// NÅR BONDEN ENDRER ELLER SLETTER en hendelse med påmeldinger (brukt av src/workflows/bondeside/hendelser.ts).
// Det som er passert, røres ikke. For det som kommer:
// - Slettet: alle påmeldingene meldes av med grunnen «avlyst», og hver får en e-post om at det er avlyst.
// - Ny dag: påmeldingen følger gangen. Var hun påmeldt tredje gang, er hun påmeldt tredje gang etter endringen.
//   Har hendelsen fått færre ganger, eller byttet fra ukentlig til månedlig, og gangen finnes ikke lenger, er den
//   avlyst for henne. Hun får e-post om ny tid eller om at det er avlyst.
// - Nytt klokkeslett: alle som kommer, får e-post om ny tid.
// Flyttes to ganger over på samme dag, kan det bli flere påmeldt enn plassene. Det er bondens valg, og hun ser det
// i listen. E-postene sendes i et eget steg etter at endringene er lagret.

type Tid = Gjentagelse & { fra: string | null; til: string | null }

// Det som trengs av hver påmelding for e-posten, og for å sette den tilbake om noe senere i arbeidsflyten feiler.
type Rad = Pameldingsdata & {
  id: string
  status: "pameldt" | "avmeldt"
  avmeldt_at: string | Date | null | undefined
  avmeldt_av: string | null
  avmeldt_grunn: string | null
  paminnelse_sendt_at: string | Date | null | undefined
}
type Forrige = {
  id: string
  dato: string
  status: "pameldt" | "avmeldt"
  avmeldt_at: Date | null
  avmeldt_av: string | null
  avmeldt_grunn: string | null
  paminnelse_sendt_at: Date | null
}

export type Pameldingsendring = {
  bonde: Bondedata | null
  // Hendelsen slik den var (for avlysningene) og slik den er nå (for ny tid).
  somVar: Hendelsesdata
  somEr: Hendelsesdata
  avlyst: Rad[]
  flyttet: Rad[]
}

const hendelsesdata = (h: Tid & Omit<Hendelsesdata, "id"> & { id: string }): Hendelsesdata => ({
  id: h.id,
  tittel: h.tittel,
  fra: h.fra ?? null,
  til: h.til ?? null,
  sted: h.sted,
  sted_tekst: h.sted_tekst ?? null,
  pris: h.pris ?? null,
  plasser: h.plasser ?? null,
})

// Hva som skjer med hver påmelding: ny dato, uendret, eller null (avlyst).
function nyDato(gammel: Tid, ny: Tid, dato: string, idag: string) {
  if (gammel.gjentas === ny.gjentas) {
    const n = gangnummer(gammel, dato)
    const flyttet = n >= 0 ? gangMedNummer(ny, n) : erGang(ny, dato) ? dato : null
    return flyttet && flyttet >= idag ? flyttet : null
  }
  return erGang(ny, dato) ? dato : null
}

// Slik påmeldingen var, for å sette den tilbake. Datoene kommer som tekst fra Query og lagres som Date.
const somDato = (tid: string | Date | null | undefined) => (tid ? new Date(tid) : null)
const forrige = (r: Rad): Forrige => ({
  id: r.id,
  dato: r.dato,
  status: r.status,
  avmeldt_at: somDato(r.avmeldt_at),
  avmeldt_av: r.avmeldt_av,
  avmeldt_grunn: r.avmeldt_grunn,
  paminnelse_sendt_at: somDato(r.paminnelse_sendt_at),
})

type Inn = { hendelse_id: string; bonde_id: string; gammel: Tid & Hendelsesdata; ny: (Tid & Hendelsesdata) | null }

// ny er null når hendelsen slettes.
export const flyttPameldingerStep = createStep(
  "flytt-pameldinger",
  async ({ hendelse_id, bonde_id, gammel, ny }: Inn, { container }) => {
    const idag = iOslo().dato
    const rader: Rad[] = (await lesPameldingRader(container, { hendelse_id, bonde_id, status: "pameldt" })).filter(
      (r) => r.dato >= idag,
    )
    const tomt: Pameldingsendring = {
      bonde: null,
      somVar: hendelsesdata(gammel),
      somEr: hendelsesdata(ny ?? gammel),
      avlyst: [],
      flyttet: [],
    }
    if (!rader.length) {
      return new StepResponse(tomt, [] as Forrige[])
    }
    const tidEndret = !!ny && (ny.fra !== gammel.fra || ny.til !== gammel.til)
    const avlyst: Rad[] = []
    const flyttet: Rad[] = []
    for (const r of rader) {
      const dato = ny ? nyDato(gammel, ny, r.dato, idag) : null
      if (!dato) {
        avlyst.push(r)
      } else if (dato !== r.dato || tidEndret) {
        flyttet.push({ ...r, dato })
      }
    }
    const tidspunkt = new Date()
    const endringer = [
      ...avlyst.map((r) => ({
        id: r.id,
        status: "avmeldt" as const,
        avmeldt_at: tidspunkt,
        avmeldt_av: "bonde",
        avmeldt_grunn: "avlyst",
      })),
      // Ny dag: påminnelsen skal sendes dagen før den nye dagen, også om den gamle var sendt.
      ...flyttet
        .filter((r) => r.dato !== rader.find((g) => g.id === r.id)?.dato)
        .map((r) => ({ id: r.id, dato: r.dato, paminnelse_sendt_at: null })),
    ]
    if (endringer.length) {
      await pameldingService(container).updatePameldings(endringer)
    }
    const bonde = await lesBondenTil(container, { id: bonde_id })
    return new StepResponse(
      { ...tomt, bonde, avlyst, flyttet },
      rader.filter((r) => endringer.some((e) => e.id === r.id)).map(forrige),
    )
  },
  async (tidligere, { container }) => {
    if (tidligere?.length) {
      await pameldingService(container).updatePameldings(tidligere)
    }
  },
)

export const varsleOmEndringStep = createStep(
  "varsle-om-endring",
  async (endring: Pameldingsendring, { container }) => {
    const { bonde } = endring
    if (!bonde) {
      return new StepResponse(null)
    }
    for (const pamelding of endring.avlyst) {
      await sendAvlyst(container, { pamelding, hendelse: endring.somVar, bonde })
    }
    for (const pamelding of endring.flyttet) {
      await sendNyTid(container, { pamelding, hendelse: endring.somEr, bonde })
    }
    return new StepResponse(null)
  },
)

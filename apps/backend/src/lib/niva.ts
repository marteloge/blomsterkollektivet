import type { MedusaContainer } from "@medusajs/framework/types"
import { BONDE_MODULE } from "../modules/bonde"
import { NIVAER } from "../modules/bonde/models/abonnement"
import type BondeService from "../modules/bonde/service"
import { FARGEFELT, FARGEFORSLAG, PRO_DELER, type Farger, type Innhold } from "../workflows/bondeside/skjema"

// NIVÅENE og hva de gir (docs/prismodell.md). Dette er det som avgjør. Butikken har den samme lista
// (apps/storefront/src/lib/bk/niva.ts) bare for å vise den, og må endres sammen med denne.

export { NIVAER }
export type Niva = (typeof NIVAER)[number]

// Det laveste nivået som gir funksjonen.
export const FUNKSJONER = {
  egne_farger: "pro",
  pro_deler: "pro",
  egne_eposter: "pro",
  statistikk: "pro",
  widget_uten_merke: "pro",
  api: "premium",
  mcp: "premium",
} as const satisfies Record<string, Niva>
export type Funksjon = keyof typeof FUNKSJONER
const FUNKSJONSNAVN = Object.keys(FUNKSJONER) as Funksjon[]

// Det kollektivet tar på hvert nivå: prosent av plantesalget i et dropp, prosent av hver betalte plass på et kurs,
// og en fast sum i kroner når et dropp godkjennes.
export const ANDELER: Record<Niva, { andel_dropp: number; andel_plass: number; fast_avgift_dropp: number }> = {
  gratis: { andel_dropp: 4, andel_plass: 4, fast_avgift_dropp: 200 },
  pro: { andel_dropp: 3, andel_plass: 3, fast_avgift_dropp: 0 },
  premium: { andel_dropp: 2, andel_plass: 2, fast_avgift_dropp: 0 },
}

// Det som trengs av en abonnementsrad. Null er en bonde som aldri har fått raden, og hun er på Gratis.
export type Abonnementsrad = {
  niva: Niva
  provetid_til: Date | string | null
  gyldig_til: Date | string | null
  prove_startet?: Date | string | null
  andel_dropp?: number
  andel_plass?: number
  fast_avgift_dropp?: number
  uten_andel?: boolean
}

const tid = (dato: Date | string | null | undefined) => (dato ? new Date(dato).getTime() : null)

// Nivået som gjelder nå. Er prøvetiden eller året passert, er hun på Gratis, selv om raden sier noe annet.
// Står begge datoene, gjelder nivået til den siste av dem.
export function aktivtNiva(rad: Abonnementsrad | null | undefined, na = new Date()): Niva {
  if (!rad || rad.niva === "gratis") {
    return "gratis"
  }
  const slutt = [tid(rad.provetid_til), tid(rad.gyldig_til)].filter((t): t is number => t !== null)
  if (slutt.length && Math.max(...slutt) < na.getTime()) {
    return "gratis"
  }
  return rad.niva
}

const rang = (niva: Niva) => NIVAER.indexOf(niva)

export function harTilgang(rad: Abonnementsrad | null | undefined, funksjon: Funksjon, na = new Date()) {
  return rang(aktivtNiva(rad, na)) >= rang(FUNKSJONER[funksjon])
}

export function tilganger(rad: Abonnementsrad | null | undefined, na = new Date()) {
  const niva = aktivtNiva(rad, na)
  return Object.fromEntries(FUNKSJONSNAVN.map((f) => [f, rang(niva) >= rang(FUNKSJONER[f])])) as Record<
    Funksjon,
    boolean
  >
}

// Andelene som gjelder nå. Raden har andelene for nivået sitt (en avtale kan gi andre tall). Når nivået er
// gått ut, gjelder tallene for Gratis. Den som er fritatt (uten_andel), betaler ingenting, også når nivået er gått ut.
export function andeler(rad: Abonnementsrad | null | undefined, na = new Date()) {
  if (rad?.uten_andel) {
    return { andel_dropp: 0, andel_plass: 0, fast_avgift_dropp: 0 }
  }
  const niva = aktivtNiva(rad, na)
  if (rad && niva === rad.niva && rad.andel_dropp != null && rad.andel_plass != null && rad.fast_avgift_dropp != null) {
    return { andel_dropp: rad.andel_dropp, andel_plass: rad.andel_plass, fast_avgift_dropp: rad.fast_avgift_dropp }
  }
  return { ...ANDELER[niva] }
}

// Slutten på prøven: 31. oktober i år, eller neste år når oktober er passert. Tiden er slutten av dagen i Norden.
export function sluttenPaSesongen(na = new Date()) {
  const [aar, maaned] = na
    .toLocaleDateString("sv-SE", { timeZone: "Europe/Oslo" })
    .split("-")
    .map(Number)
  return sluttenPaDag(`${maaned > 10 ? aar + 1 : aar}-10-31`)
}

// Det siste millisekundet av en dag («2027-10-31») i Norden: midnatt dagen etter, ett millisekund før.
// Forskjellen fra UTC leses av Intl, så sommertid er med. Den byttes klokka 01 UTC, så forskjellen ved midnatt UTC
// er den samme som ved midnatt i Norden.
export function sluttenPaDag(dato: string) {
  const [aar, maaned, dag] = dato.split("-").map(Number)
  const midnatt = Date.UTC(aar, maaned - 1, dag + 1)
  return new Date(midnatt - osloForskjell(new Date(midnatt)) - 1)
}

// Hvor mange millisekunder Norden er foran UTC på det tidspunktet.
function osloForskjell(tidspunkt: Date) {
  const deler = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Oslo",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(tidspunkt)
  const verdi = (type: string) => Number(deler.find((del) => del.type === type)?.value)
  const somUtc = Date.UTC(verdi("year"), verdi("month") - 1, verdi("day"), verdi("hour"), verdi("minute"), verdi("second"))
  return somUtc - tidspunkt.getTime()
}

export async function lesAbonnement(container: MedusaContainer, bonde_id: string) {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const [rad] = await bonder.listAbonnements({ bonde_id }, { take: 1 })
  return (rad ?? null) as (Abonnementsrad & { id: string; bonde_id: string }) | null
}

// Det bonden og administrator ser om nivået: hva som gjelder nå, hva raden sier, prøven, andelene og tilgangene.
export function nivaInfo(rad: Abonnementsrad | null, na = new Date()) {
  const niva = aktivtNiva(rad, na)
  return {
    niva,
    // Nivået raden sier. Er det et annet enn niva, er prøvetiden eller året gått ut.
    valgt_niva: rad?.niva ?? "gratis",
    provetid_til: rad?.provetid_til ?? null,
    gyldig_til: rad?.gyldig_til ?? null,
    prove_brukt: !!rad?.prove_startet,
    // Prøven er for den som er på Gratis og ikke har prøvd før.
    kan_prove: !rad?.prove_startet && niva === "gratis",
    i_provetid: niva !== "gratis" && !!rad?.provetid_til && rad.niva === "pro" && !!rad.prove_startet,
    andeler: andeler(rad, na),
    // Administrator har fritatt bonden for andelen vår. Da er andelene over 0.
    uten_andel: !!rad?.uten_andel,
    tilganger: tilganger(rad, na),
    funksjoner: FUNKSJONER,
  }
}

export async function lesNiva(container: MedusaContainer, bonde_id: string) {
  return nivaInfo(await lesAbonnement(container, bonde_id))
}

// BONDENS SIDE uten tilgang. Det hun har lagret, står. Bare visningen endres.
type Forslag = keyof typeof FARGEFORSLAG
const FORSLAGENE = Object.keys(FARGEFORSLAG) as Forslag[]

// Fargene er nøyaktig et av forslagene, under det navnet.
export const erFargeforslag = ({ tema, farger }: Innhold["utseende"]) =>
  tema !== "egen" && FARGEFELT.every((felt) => FARGEFORSLAG[tema][felt] === farger[felt].toLowerCase())

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

// Forslaget som ligger nærmest fargene hennes: minst avstand i RGB, summert over de fem feltene. Burgunder står
// først og vinner når det er likt.
export function naermesteForslag(farger: Farger): Forslag {
  let best: Forslag = "burgunder"
  let minst = Infinity
  for (const tema of FORSLAGENE) {
    const avstand = FARGEFELT.reduce((sum, felt) => {
      const [a, b] = [rgb(farger[felt]), rgb(FARGEFORSLAG[tema][felt])]
      return sum + a.reduce((s, verdi, i) => s + (verdi - b[i]) ** 2, 0)
    }, 0)
    if (avstand < minst) {
      best = tema
      minst = avstand
    }
  }
  return best
}

// Siden slik kundene ser den med nivået bonden har nå. Egne farger blir det nærmeste forslaget, og Pro-delene er
// skjult når hun ikke har tilgang til dem.
export function sideForNiva(side: Innhold, rad: Abonnementsrad | null, na = new Date()): Innhold {
  const tilgang = tilganger(rad, na)
  let { utseende, deler } = side
  if (!tilgang.egne_farger && !erFargeforslag(utseende)) {
    const tema = naermesteForslag(utseende.farger)
    utseende = { ...utseende, tema, farger: { ...FARGEFORSLAG[tema] } }
  }
  if (!tilgang.pro_deler) {
    deler = { ...deler, skjult: [...new Set([...deler.skjult, ...PRO_DELER])] }
  }
  return { ...side, utseende, deler }
}

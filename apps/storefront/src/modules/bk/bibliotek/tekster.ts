import { Biblioteksbilde, Fargegruppe, Nyanse, Visningsnavn } from "@lib/bk/typer"
import { sendetid } from "@modules/bk/dropp/levering"
import { stor } from "@modules/bk/felles/format"
import type { CSSProperties } from "react"
import type { useFormatter, useTranslations } from "next-intl"

// Oversetteren for navnerommet bibliotek og formatereren, fra useTranslations/getTranslations og useFormatter/getFormatter.
export type Oversetter = ReturnType<typeof useTranslations<"bibliotek">>
export type Formaterer = ReturnType<typeof useFormatter>

// Verdiene API-et bruker. Navnene som vises står i meldingene under verdi.<gruppe>.<verdi>.
// Rekkefølgen er rekkefølgen filtrene vises i.
export const FARGER = ["hvit", "gul", "oransje", "rosa", "rod", "lilla", "bla", "gronn", "brun", "svart"]
export const LEVETIDER = ["ettarig", "toarig", "flerarig"]
export const BRUK = ["snittblomst", "torkeblomst", "bed", "krukke", "pollinator", "spiselig"]
export const LYS = ["sol", "halvskygge", "skygge"]

export const KULDE = ["hardfor", "halvhardfor", "varmekjaer"]

// Butikkens farge for hver fargegruppe: prikken i fargevalgene og fargen flisene og rammene i plantebiblioteket
// tones i. Samme tabell i skjemaet der bonden foreslår en sort.
export const FARGEHEX: Record<Fargegruppe, string> = {
  hvit: "#FFFFFF",
  gul: "#F2C94C",
  oransje: "#F2994A",
  rosa: "#F4A6C0",
  rod: "#C0392B",
  lilla: "#8E6BBF",
  bla: "#4A78C2",
  gronn: "#5C9A5C",
  brun: "#8A5A3C",
  svart: "#222222",
}

// NYANSENE: fargen til prikken og fargegruppen hver nyanse hører til, i rekkefølgen de vises i skjemaene (gruppe for
// gruppe, fra lyst til mørkt). Samme liste som NYANSER i Medusa
// (apps/backend/src/modules/plantebibliotek/models/felles.ts). Endres den ene, må den andre følge.
// Navnene står i bibliotek.json under verdi.nyanse.
export const NYANSER: Record<Nyanse, { gruppe: Fargegruppe; hex: string }> = {
  hvit: { gruppe: "hvit", hex: FARGEHEX.hvit },
  kremhvit: { gruppe: "hvit", hex: "#FBF3DC" },
  champagne: { gruppe: "hvit", hex: "#F1DFC0" },
  lysgul: { gruppe: "gul", hex: "#FBEFA5" },
  gul: { gruppe: "gul", hex: FARGEHEX.gul },
  gyllen: { gruppe: "gul", hex: "#E3A92B" },
  fersken: { gruppe: "oransje", hex: "#FBD0B2" },
  aprikos: { gruppe: "oransje", hex: "#F7B77A" },
  oransje: { gruppe: "oransje", hex: FARGEHEX.oransje },
  korall: { gruppe: "oransje", hex: "#F27E63" },
  terrakotta: { gruppe: "oransje", hex: "#C9744F" },
  lyserosa: { gruppe: "rosa", hex: "#FBD9E3" },
  rosa: { gruppe: "rosa", hex: FARGEHEX.rosa },
  laks: { gruppe: "rosa", hex: "#F7A58C" },
  gammelrosa: { gruppe: "rosa", hex: "#D4979F" },
  sterkrosa: { gruppe: "rosa", hex: "#E8558F" },
  rod: { gruppe: "rod", hex: FARGEHEX.rod },
  morkrod: { gruppe: "rod", hex: "#8E1B1F" },
  burgunder: { gruppe: "rod", hex: "#6D1A2D" },
  lavendel: { gruppe: "lilla", hex: "#C5B3E6" },
  mauve: { gruppe: "lilla", hex: "#B48CA8" },
  lilla: { gruppe: "lilla", hex: FARGEHEX.lilla },
  morklilla: { gruppe: "lilla", hex: "#4B2A63" },
  lysebla: { gruppe: "bla", hex: "#BCD4F0" },
  bla: { gruppe: "bla", hex: FARGEHEX.bla },
  morkbla: { gruppe: "bla", hex: "#263F7A" },
  lime: { gruppe: "gronn", hex: "#C5DC7A" },
  gronn: { gruppe: "gronn", hex: FARGEHEX.gronn },
  bronse: { gruppe: "brun", hex: "#B07A3E" },
  brun: { gruppe: "brun", hex: FARGEHEX.brun },
  sjokolade: { gruppe: "brun", hex: "#4E2E22" },
  svart: { gruppe: "svart", hex: FARGEHEX.svart },
}
export const NYANSENOKLER = Object.keys(NYANSER) as Nyanse[]
// En nøkkel butikken ikke kjenner (en ny nyanse i Medusa før butikken er lagt ut), vises ikke.
export const erNyanse = (nokkel: string): nokkel is Nyanse => nokkel in NYANSER
// Nyansene til en sort. Har den ingen (et svar fra før feltet kom), er fargegruppene nyansene: hver gruppe er selv
// en nyanse.
export const nyanserFor = (sort: { nyanser?: string[]; fargegrupper: string[] }) =>
  (sort.nyanser?.length ? sort.nyanser : sort.fargegrupper).filter(erNyanse)

const hex = (gruppe: string | undefined) => (gruppe && gruppe in FARGEHEX ? FARGEHEX[gruppe as Fargegruppe] : null)

// Sortens farger som stilen til en flis eller ramme: --t er hovedfargen, --t2 den andre (eller hovedfargen igjen).
// En sort uten kjent fargegruppe står på hvitt.
export const sortfarger = (fargegrupper: string[]) => {
  const forste = hex(fargegrupper[0]) ?? FARGEHEX.hvit
  return { "--t": forste, "--t2": hex(fargegrupper[1]) ?? forste } as CSSProperties & { "--t": string; "--t2": string }
}

const VERDIER = { farge: FARGER, nyanse: NYANSENOKLER as string[], levetid: LEVETIDER, bruk: BRUK, lys: LYS, kulde: KULDE }
export type Verdigruppe = keyof typeof VERDIER

export const kjent = (liste: string[], verdi: string) => liste.includes(verdi)

// Ukjente verdier vises som de er, så en ny verdi i API-et ikke forsvinner.
export const navnPa = (t: Oversetter, gruppe: Verdigruppe, verdi: string) =>
  kjent(VERDIER[gruppe], verdi) ? t(`verdi.${gruppe}.${verdi}`) : verdi

// «6–7 cm», «6 cm» når bare den ene grensen er satt eller de er like.
export const cm = (min: number | null, max: number | null) => {
  if (min === null && max === null) {
    return null
  }
  if (min === null || max === null || min === max) {
    return `${min ?? max} cm`
  }
  return `${min}–${max} cm`
}

// Samme mål i en setning: «fra 6 til 7 cm», eller «6 cm».
export const cmISetning = (t: Oversetter, min: number | null, max: number | null) =>
  min !== null && max !== null && min !== max ? t("maal.spenn", { min, max }) : cm(min, max)

// Månedens navn slik språket skriver det midt i en setning. 1 er januar.
export const maned = (format: Formaterer, nummer: number) =>
  format.dateTime(new Date(Date.UTC(2026, nummer - 1, 15)), { month: "long" })

// «juli–september», «juli» når bare den ene måneden er satt eller de er like.
export const maneder = (format: Formaterer, fra: number | null, til: number | null) => {
  const forste = fra === null ? null : maned(format, fra)
  const siste = til === null ? null : maned(format, til)
  if (!forste || !siste || forste === siste) {
    return forste ?? siste ?? null
  }
  return `${forste}–${siste}`
}

// «a, b og c» på språket som vises.
export const somListe = (format: Formaterer, ord: string[]) => format.list(ord, { type: "conjunction" })

// Artens navn står med liten bokstav midt i en setning, som andre plantenavn. Det latinske navnet skrives som det er.
export const artsnavnMidt = (art: Visningsnavn) => (art.navn_latinsk ? art.navn : art.navn.toLowerCase())

// «sørgeskabiosa (Scabiosa atropurpurea)», eller bare det latinske navnet når det er navnet som vises.
export const artsnavnHelt = (art: Visningsnavn & { latinsk_navn: string }) =>
  art.navn_latinsk ? art.navn : `${art.navn.toLowerCase()} (${art.latinsk_navn})`

// Fargen på en sort slik flisene, sortssiden og spørsmålene viser den, med liten forbokstav som midt i en setning:
// fargen med ord, «rosa og hvit». Er den ikke oversatt til språket (Medusa sender null), står fargegruppene i stedet:
// «rosa och vit». null når ingen av delene finnes. Først i en linje: fargetekst.
export const fargeord = (t: Oversetter, format: Formaterer, sort: { farge: string | null; fargegrupper: string[] }) =>
  sort.farge ??
  (sort.fargegrupper.length
    ? somListe(format, sort.fargegrupper.map((gruppe) => navnPa(t, "farge", gruppe).toLowerCase()))
    : null)

// Samme farge med stor forbokstav, slik den står alene: «Rosa och vit».
export const fargetekst = (t: Oversetter, format: Formaterer, sort: { farge: string | null; fargegrupper: string[] }) => {
  const ord = fargeord(t, format, sort)
  return ord && stor(ord)
}

// Det første bildet med rollen, etter rekkefølgen bonden eller redaktøren har satt.
export const bildeMedRolle = <B extends Pick<Biblioteksbilde, "rolle" | "rekkefolge">>(
  bilder: B[],
  rolle: "stilker" | "portrett"
) => bilder.filter((bilde) => bilde.rolle === rolle).sort((a, b) => a.rekkefolge - b.rekkefolge)[0] ?? null

// Livssyklusen med kulden når den er kjent: «Halvhardfør ettårig», ellers bare «Ettårig».
export const livsmerke = (t: Oversetter, art: { levetid: string; kulde: string | null }) => {
  const levetid = navnPa(t, "levetid", art.levetid)
  return art.kulde
    ? t("livsmerke", { kulde: navnPa(t, "kulde", art.kulde), levetid: levetid.toLocaleLowerCase() })
    : levetid
}

// LEVERINGSLINJEN: «Sendes april 2027.» Bonden skriver selv når droppet sendes (fritekst, på norsk). Noen skriver hele
// setningen, som «Sendes ikke, dette er en prøve», og da ble det «Sendes sendes ikke …». Regelen for hva som er
// bondens egen setning, står i modules/bk/dropp/levering.ts, og er den samme som på droppsiden og i kassen.
export const leveringslinje = (t: Oversetter, sendes: string, sprak: string) => {
  if (!sendes.trim()) {
    return null
  }
  const tid = sendetid(sendes, sprak)
  return "egen" in tid ? `${tid.egen}.` : t("levering.sendes", { nar: tid.nar })
}

export const stilkerAlt = (t: Oversetter, navn: string) => t("alt.stilker", { navn })
export const portrettAlt = (t: Oversetter, navn: string) => t("alt.portrett", { navn })

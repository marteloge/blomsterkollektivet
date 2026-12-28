import { Biblioteksbilde, Fargegruppe } from "@lib/bk/typer"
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

const hex = (gruppe: string | undefined) => (gruppe && gruppe in FARGEHEX ? FARGEHEX[gruppe as Fargegruppe] : null)

// Sortens farger som stilen til en flis eller ramme: --t er hovedfargen, --t2 den andre (eller hovedfargen igjen).
// En sort uten kjent fargegruppe står på hvitt.
export const sortfarger = (fargegrupper: string[]) => {
  const forste = hex(fargegrupper[0]) ?? FARGEHEX.hvit
  return { "--t": forste, "--t2": hex(fargegrupper[1]) ?? forste } as CSSProperties & { "--t": string; "--t2": string }
}

const VERDIER = { farge: FARGER, levetid: LEVETIDER, bruk: BRUK, lys: LYS, kulde: KULDE }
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

// Artens navn står med liten bokstav midt i en setning, som andre plantenavn. Uten navn brukes det latinske.
export const artsnavnMidt = (art: { navn: string | null; latinsk_navn: string }) =>
  art.navn?.toLowerCase() ?? art.latinsk_navn

// «sørgeskabiosa (Scabiosa atropurpurea)», eller bare det latinske navnet.
export const artsnavnHelt = (art: { navn: string | null; latinsk_navn: string }) =>
  art.navn ? `${art.navn.toLowerCase()} (${art.latinsk_navn})` : art.latinsk_navn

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

export const stilkerAlt = (t: Oversetter, navn: string) => t("alt.stilker", { navn })
export const portrettAlt = (t: Oversetter, navn: string) => t("alt.portrett", { navn })

import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { Innhold } from "../../workflows/bondeside/skjema"
import { lesSide } from "../bonde"
import { lesAbonnement, sideForNiva, type Abonnementsrad } from "../niva"
import { tekst } from "../tekster"
import { fullAdresse } from "./bilder"
import { butikkadresse } from "../folging"
import { portrettadresse } from "./portrett"

// TEMAET for e-postene (docs/epost.md del 4 og 5, utseendet fra design/runde14/d). Flaten rundt kortet, titlene,
// knappen og logoen følger bondens side slik kundene ser den: fargene, merket, logoen og skriften fra «Siden din»,
// gjennom sideForNiva, så egne farger blir det nærmeste forslaget uten Pro. Navnet øverst, det hvite kortet, teksten
// og erteblomsten er alltid Blomsterkollektivets. Fargene rettes her så teksten alltid kan leses, også i mørk modus.
// Ingenting av det bonden har valgt, endres på siden. Kontrasten regnes som i WCAG 2 (relativ luminans).

export type Eposttema = {
  // null: Blomsterkollektivet selv
  merke: string | null
  // Full adresse til logoen fra «Siden din», eller null
  logo: string | null
  // Portrettet fra profilen som liten JPEG (src/lib/epost/portrett.ts), brukt når hun ikke har logo. Full adresse.
  portrett: string | null
  // Linjen under merket: «Marte, Stavanger»
  undertekst: string | null
  skrift: "serif" | "sans"
  // Flaten rundt kortet
  bunn: string
  // Titlene, minst 3:1 mot hvitt og mot bunnen
  tittel: string
  // Brødteksten. Alltid vår, minst 7:1 mot hvitt og bunnen
  blekk: string
  // Smått, minst 4,5:1 mot hvitt, bunnen og boksen
  dempet: string
  knapp: string
  // Hvit eller blekket, minst 4,5:1 mot knappen
  knapptekst: string
  // Minst 4,5:1 mot hvitt
  lenke: string
  linje: string
  // Streken til venstre for bondens egen tekst
  strek: string
  // Bakgrunnen i boksene
  boks: string
  mork: { tittel: string; knapp: string; knapptekst: string; lenke: string }
}

// Fargene i mørk modus som ikke kommer fra bonden. Samme som i skissene.
export const MORK = {
  bunn: "#161312",
  kort: "#211d1b",
  tekst: "#efe7e1",
  dempet: "#b9aca4",
  linje: "#3a332f",
  boks: "#2a2522",
  morkKnapptekst: "#1a1412",
}

const HVIT = "#ffffff"
const SVART = "#000000"
// Teksten er alltid vår: svart brødtekst og en varm grå for det dempede (design/runde14/d).
const BLEKK = "#111111"
const DEMPET = "#665953"

type Rgb = [number, number, number]
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const hex = (farge: Rgb) => `#${farge.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`

// a blandet med b: andel 0 er a, 1 er b.
export const bland = (a: string, b: string, andel: number) => {
  const [x, y] = [rgb(a), rgb(b)]
  return hex(x.map((v, i) => v + (y[i] - v) * andel) as Rgb)
}

const luminans = (farge: string) => {
  const [r, g, b] = rgb(farge).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function kontrast(a: string, b: string) {
  const [x, y] = [luminans(a), luminans(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

// Blander fargen mot mot (svart eller hvit) i små steg til den har minst krav mot alle flatene. Svart og hvit har
// 21:1 mot hverandre, så det går alltid til slutt.
function rettMot(farge: string, mot: string, flater: string[], krav: number) {
  for (let andel = 0; andel <= 1; andel += 0.02) {
    const prove = bland(farge, mot, andel)
    if (flater.every((flate) => kontrast(prove, flate) >= krav)) {
      return prove
    }
  }
  return mot
}

// Farge som tone, metning og lyshet (0 til 1).
function hsl(farge: string): [number, number, number] {
  const [r, g, b] = rgb(farge).map((v) => v / 255)
  const [hoy, lav] = [Math.max(r, g, b), Math.min(r, g, b)]
  const l = (hoy + lav) / 2
  if (hoy === lav) {
    return [0, 0, l]
  }
  const d = hoy - lav
  const s = l > 0.5 ? d / (2 - hoy - lav) : d / (hoy + lav)
  const h = hoy === r ? (g - b) / d + (g < b ? 6 : 0) : hoy === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}

function fraHsl([h, s, l]: [number, number, number]) {
  const kanal = (n: number) => {
    const k = (n + h * 12) % 12
    return (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255
  }
  return hex([kanal(0), kanal(8), kanal(4)])
}

// Lysner fargen med samme tone og metning til den har krav mot flaten: burgunder blir rosa, ikke grå, i mørk modus.
function lysne(farge: string, flate: string, krav: number) {
  const [h, s, l] = hsl(farge)
  for (let lyshet = l; lyshet <= 1; lyshet += 0.01) {
    const prove = fraHsl([h, s, lyshet])
    if (kontrast(prove, flate) >= krav) {
      return prove
    }
  }
  return HVIT
}

type Grunnlag = { bunn: string; tittel: string; knapp: string }
type Valg = {
  merke: string | null
  logo: string | null
  skrift: "serif" | "sans"
  portrett?: string | null
  undertekst?: string | null
}

// Fargene fra siden blir et tema med kontrastreglene i docs/epost.md del 4. Bondens blekk brukes ikke: teksten er
// alltid vår.
export function lagTema(farger: Grunnlag, valg: Valg): Eposttema {
  const blekk = BLEKK
  // Bunnen er flaten rundt kortet. En mørk bunn lysnes, så det som står på den (bunnteksten), kan leses.
  const bunn = rettMot(farger.bunn, HVIT, [blekk], 7)
  const boks = bland(bunn, HVIT, 0.5)
  const linje = bland(bunn, blekk, 0.06)
  const tittel = rettMot(farger.tittel, SVART, [HVIT, bunn], 3)
  const dempet = rettMot(DEMPET, blekk, [HVIT, bunn, boks], 4.5)
  // Knappen: bondens farge, men aldri så lys at den forsvinner mot det hvite kortet.
  const knapp = rettMot(farger.knapp, SVART, [HVIT], 1.5)
  const knapptekst = velgTekst(knapp, blekk)
  const knappRettet = knapptekst ? knapp : rettMot(knapp, SVART, [HVIT], 4.5)
  const lenke = [knappRettet, tittel].find((f) => kontrast(f, HVIT) >= 4.5) ?? blekk

  // Mørk modus: bondens farger lysnet med samme tone til de står tydelig på det mørke kortet. Knappen får samme
  // lyse farge som titlene, med mørk tekst (design/runde14/d). Kravet er strengere enn 4,5:1 og 3:1, for en
  // lys pastell er det skissene viser.
  const morkTittel = lysne(tittel, MORK.kort, 9)
  const morkKnapp = lysne(knappRettet, MORK.kort, 9)
  return {
    merke: valg.merke,
    logo: valg.logo,
    portrett: valg.portrett ?? null,
    undertekst: valg.undertekst ?? null,
    skrift: valg.skrift,
    bunn,
    tittel,
    blekk,
    dempet,
    knapp: knappRettet,
    knapptekst: knapptekst ?? HVIT,
    lenke,
    linje,
    strek: bland(bunn, tittel, 0.16),
    boks,
    mork: {
      tittel: morkTittel,
      knapp: morkKnapp,
      knapptekst: velgTekst(morkKnapp, MORK.morkKnapptekst) ?? rettMot(MORK.morkKnapptekst, SVART, [morkKnapp], 4.5),
      lenke: lysne(lenke, MORK.kort, 7),
    },
  }
}

// Hvit tekst når den gir 4,5:1 mot knappen, ellers den mørke. Null når ingen av dem gjør det: da rettes knappen.
function velgTekst(knapp: string, mork: string) {
  if (kontrast(HVIT, knapp) >= 4.5) {
    return HVIT
  }
  return kontrast(mork, knapp) >= 4.5 ? mork : null
}

// Blomsterkollektivets eget utseende, til e-postene fra oss og til bønder som har standardforslaget. Kremfarget
// flate, som butikken (FARGEFORSLAG.burgunder).
const KOLLEKTIVFARGER = { bunn: "#ffede0", tittel: "#5e1a2b", knapp: "#5e1a2b" }
export const KOLLEKTIVET = lagTema(KOLLEKTIVFARGER, { merke: null, logo: null, skrift: "serif" })

// Temaet til en bonde, av siden hennes slik kundene ser den. Standardforslaget (burgunder) er Blomsterkollektivets
// utseende. Skriftvalget «moderne» blir systemskriften i titlene, de andre Georgia: nettskrifter virker ikke i Gmail
// og Outlook. logo og portrett er fulle adresser, eller null.
export function epostTema(side: Innhold, rad: Abonnementsrad | null, valg: Omit<Valg, "skrift">) {
  const { utseende } = sideForNiva(side, rad)
  const farger = utseende.tema === "burgunder" ? KOLLEKTIVFARGER : utseende.farger
  return lagTema(farger, { ...valg, skrift: utseende.skrift === "moderne" ? "sans" : "serif" })
}

// Avsenderen for det kunden får i en bondes navn: «{merke} via Blomsterkollektivet», fra adressen som ikke tar imot
// svar. E-post er enveis (Marte 2026-12-28): bunnen sier at svar ikke kommer fram, og hvor hun kan skrive (ikkeSvar i
// src/lib/epost/oppsett.ts).
export type Avsender = { avsendernavn: string; ingenSvar: true }

export const fraBonden = (sprak: string, bonde: { merke: string }): Avsender => ({
  avsendernavn: tekst(sprak, "epost.folg.fra", { merke: bonde.merke }),
  ingenSvar: true,
})

// Kontaktskjemaet på siden hennes, eller null når siden ikke viser det. Delen vises når den står i rekkefølgen og
// ikke er skjult, og den har alltid innhold (harInnhold i apps/storefront/src/modules/bk/bondeside/bondeside.tsx).
// deler er de kundene ser (sideForNiva).
export const kontaktadresse = (butikk: string, handle: string, deler: { rekkefolge: string[]; skjult: string[] }) =>
  deler.rekkefolge.includes("kontakt") && !deler.skjult.includes("kontakt")
    ? `${butikk}/bonde/${encodeURIComponent(handle)}#kontakt`
    : null

// kontakt: kontaktadresse, så e-postene kan lenke dit i stedet for å ta imot svar.
export type Bondetema = { id: string; handle: string; merke: string; kontakt: string | null; tema: Eposttema }

// Leser temaet og avsenderen til en bonde, med id eller handle. Null når bonden ikke finnes.
export async function lesBondetema(
  container: MedusaContainer,
  finn: { id: string } | { handle: string }
): Promise<Bondetema | null> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "handle", "merke", "navn", "epost", "sted", "omtale", "bilde", "bilde_fokus", "bilde_zoom", "sprak"],
    filters: finn,
  })
  const bonde = data[0]
  if (!bonde) {
    return null
  }
  const [{ side }, abonnement] = await Promise.all([lesSide(container, bonde.id, bonde), lesAbonnement(container, bonde.id)])
  // Logoen og portrettet er hennes egne, og vises uansett bryteren for blomsterbildene. En logo i WebP vises ikke i
  // Outlook, så da står merket alene. Portrettet gjøres alltid om til en liten JPEG.
  return {
    id: bonde.id,
    handle: bonde.handle,
    merke: bonde.merke,
    kontakt: kontaktadresse(butikkadresse(container), bonde.handle, sideForNiva(side, abonnement).deler),
    tema: epostTema(side, abonnement, {
      merke: bonde.merke,
      logo: fullAdresse(side.topp.logo),
      portrett: portrettadresse(container, bonde),
      undertekst: [bonde.navn, bonde.sted].filter(Boolean).join(", ") || null,
    }),
  }
}

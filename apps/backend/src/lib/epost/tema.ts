import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { Innhold } from "../../workflows/bondeside/skjema"
import { lesSide } from "../bonde"
import { lesAbonnement, sideForNiva, type Abonnementsrad } from "../niva"
import { tekst } from "../tekster"

// TEMAET for e-postene (docs/epost.md del 4 og 5). E-posten ser ut som bondens side slik kundene ser den: fargene,
// merket, logoen og skriften fra «Siden din», gjennom sideForNiva, så egne farger blir det nærmeste forslaget uten
// Pro. Kortet er alltid hvitt. Fargene rettes her så teksten alltid kan leses, også i mørk modus. Ingenting av det
// bonden har valgt, endres på siden. Kontrasten regnes som i WCAG 2 (relativ luminans).

export type Eposttema = {
  // null: Blomsterkollektivet selv
  merke: string | null
  // Full adresse til logoen fra «Siden din», eller null
  logo: string | null
  skrift: "serif" | "sans"
  // Flaten rundt kortet og toppen
  bunn: string
  // Titler og merket i toppen, minst 3:1 mot hvitt og mot bunnen
  tittel: string
  // Brødtekst, minst 7:1 mot hvitt
  blekk: string
  // Smått, minst 4,5:1 mot hvitt, bunnen og boksen
  dempet: string
  knapp: string
  // Hvit eller blekket, minst 4,5:1 mot knappen
  knapptekst: string
  // Minst 4,5:1 mot hvitt
  lenke: string
  linje: string
  // Bakgrunnen i boksene og bunnen av e-posten
  boks: string
  mork: { tittel: string; knapp: string; knapptekst: string; lenke: string; topp: string }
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
export const STANDARD_BLEKK = "#2b2220"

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

type Grunnlag = { bunn: string; tittel: string; knapp: string; blekk: string }

// Fargene fra siden blir et tema med kontrastreglene i docs/epost.md del 4.
export function lagTema(farger: Grunnlag, valg: { merke: string | null; logo: string | null; skrift: "serif" | "sans" }): Eposttema {
  const blekk = kontrast(farger.blekk, HVIT) >= 7 ? farger.blekk : STANDARD_BLEKK
  // Bunnen er flaten under toppen og rundt kortet. En mørk bunn lysnes, så det som står på den, kan leses.
  const bunn = rettMot(farger.bunn, HVIT, [blekk], 7)
  const boks = bland(bunn, HVIT, 0.5)
  const linje = bland(bunn, blekk, 0.08)
  const tittel = rettMot(farger.tittel, SVART, [HVIT, bunn], 3)
  const dempet = rettMot(bland(blekk, HVIT, 0.45), blekk, [HVIT, bunn, boks], 4.5)
  // Knappen: bondens farge, men aldri så lys at den forsvinner mot det hvite kortet.
  const knapp = rettMot(farger.knapp, SVART, [HVIT], 1.5)
  const knapptekst = velgTekst(knapp, blekk)
  const knappRettet = knapptekst ? knapp : rettMot(knapp, SVART, [HVIT], 4.5)
  const lenke = [knappRettet, tittel].find((f) => kontrast(f, HVIT) >= 4.5) ?? blekk

  // Mørk modus: bondens farger lysnet til de kan leses på det mørke kortet.
  const morkTittel = rettMot(tittel, HVIT, [MORK.kort], 4.5)
  const morkKnapp = rettMot(knappRettet, HVIT, [MORK.kort], 3)
  const morkTopp = bland(MORK.bunn, tittel, 0.12)
  return {
    merke: valg.merke,
    logo: valg.logo,
    skrift: valg.skrift,
    bunn,
    tittel,
    blekk,
    dempet,
    knapp: knappRettet,
    knapptekst: knapptekst ?? HVIT,
    lenke,
    linje,
    boks,
    mork: {
      tittel: rettMot(morkTittel, HVIT, [morkTopp], 4.5),
      knapp: morkKnapp,
      knapptekst: velgTekst(morkKnapp, MORK.morkKnapptekst) ?? rettMot(MORK.morkKnapptekst, SVART, [morkKnapp], 4.5),
      lenke: rettMot(lenke, HVIT, [MORK.kort], 4.5),
      topp: morkTopp,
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

// Blomsterkollektivets eget utseende, til e-postene fra oss og til bønder som har standardforslaget.
const KOLLEKTIVFARGER = { bunn: "#f6f1ea", tittel: "#5e1a2b", knapp: "#5e1a2b", blekk: STANDARD_BLEKK }
export const KOLLEKTIVET = lagTema(KOLLEKTIVFARGER, { merke: null, logo: null, skrift: "serif" })

// Temaet til en bonde, av siden hennes slik kundene ser den. Standardforslaget (burgunder) er Blomsterkollektivets
// utseende. Skriftvalget «moderne» blir systemskriften i titlene, de andre Georgia: nettskrifter virker ikke i Gmail
// og Outlook. logo er den fulle adressen, eller null.
export function epostTema(side: Innhold, rad: Abonnementsrad | null, merke: string, logo: string | null = null) {
  const { utseende } = sideForNiva(side, rad)
  const farger = utseende.tema === "burgunder" ? KOLLEKTIVFARGER : utseende.farger
  return lagTema(farger, { merke, logo, skrift: utseende.skrift === "moderne" ? "sans" : "serif" })
}

export type Bondeavsender = { merke: string; epost: string | null }

// Avsender og svar for det kunden får om én bonde (docs/epost.md del 4): «{merke} via Blomsterkollektivet», og svar
// til e-posten på profilen. Har hun ingen, går e-posten fra adressen som ikke tar imot svar.
export type Avsender = { avsendernavn: string; svarTil?: string; ingenSvar?: boolean }

export const fraBonden = (sprak: string, bonde: Bondeavsender): Avsender => ({
  avsendernavn: tekst(sprak, "epost.folg.fra", { merke: bonde.merke }),
  ...(bonde.epost ? { svarTil: bonde.epost } : { ingenSvar: true }),
})

// Logoen må være en full adresse i e-post. WebP vises ikke i Outlook, så da står merket alene.
function logoadresse(container: MedusaContainer, logo: string | null | undefined) {
  if (!logo || /\.webp(\?|$)/i.test(logo)) {
    return null
  }
  return logo.startsWith("/")
    ? `${container.resolve(ContainerRegistrationKeys.CONFIG_MODULE).admin.storefrontUrl}${logo}`
    : logo
}

export type Bondetema = { id: string; handle: string; merke: string; epost: string | null; tema: Eposttema }

// Leser temaet og avsenderen til en bonde, med id eller handle. Null når bonden ikke finnes.
export async function lesBondetema(
  container: MedusaContainer,
  finn: { id: string } | { handle: string }
): Promise<Bondetema | null> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "handle", "merke", "epost", "sted", "omtale", "bilde", "bilde_fokus", "sprak"],
    filters: finn,
  })
  const bonde = data[0]
  if (!bonde) {
    return null
  }
  const [{ side }, abonnement] = await Promise.all([lesSide(container, bonde.id, bonde), lesAbonnement(container, bonde.id)])
  return {
    id: bonde.id,
    handle: bonde.handle,
    merke: bonde.merke,
    epost: bonde.epost ?? null,
    tema: epostTema(side, abonnement, bonde.merke, logoadresse(container, side.topp.logo)),
  }
}

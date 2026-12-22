import { Farger, SKRIFTER, TEMAER, Utseende } from "@lib/bk/bondeside-typer"

// FARGER OG SKRIFT for bondens side. Forslagene har de samme verdiene som data-tema på den offentlige siden. Et forslag
// fyller ut de fem feltene, og bonden kan endre hvert av dem. Fargene er hennes valg, og de sjekkes ikke.

export type Tema = (typeof TEMAER)[number]
export type Skrift = (typeof SKRIFTER)[number]

export const FARGEFELT = ["bunn", "kort", "tittel", "knapp", "blekk"] as const satisfies readonly (keyof Farger)[]

const farger = (bunn: string, kort: string, tittel: string, knapp: string, blekk: string): Farger => ({
  bunn,
  kort,
  tittel,
  knapp,
  blekk,
})

export const FORSLAG: Record<Exclude<Tema, "egen">, Farger> = {
  burgunder: farger("#ffede0", "#ffffff", "#5e1a2b", "#5e1a2b", "#000000"),
  rosa: farger("#fce9ee", "#ffffff", "#932e52", "#932e52", "#26121b"),
  hvit: farger("#ffffff", "#f6f3ee", "#1f1f1f", "#1f1f1f", "#161616"),
  beige: farger("#f1e8d8", "#fbf7ef", "#5a4430", "#5a4430", "#231b13"),
  skog: farger("#eef1e8", "#ffffff", "#24452f", "#24452f", "#14211a"),
  hav: farger("#eaf0f2", "#ffffff", "#1d3d5c", "#1d3d5c", "#0f1c26"),
  solsikke: farger("#fbf1dc", "#ffffff", "#7a4a0e", "#7a4a0e", "#1e1408"),
  lyng: farger("#f3ecf2", "#ffffff", "#5b2a63", "#5b2a63", "#1c1020"),
}
export const FORSLAGENE = Object.keys(FORSLAG) as Exclude<Tema, "egen">[]

export const STANDARDUTSEENDE: Utseende = { tema: "burgunder", skrift: "klassisk", farger: FORSLAG.burgunder }

// Forslaget fargene er like, ellers «egen».
export const temaFor = (f: Farger): Tema =>
  FORSLAGENE.find((tema) => FARGEFELT.every((felt) => FORSLAG[tema][felt] === f[felt])) ?? "egen"

// Skriftene lastes av next/font (skrifter.ts og den offentlige siden). Navnet vises på kortet, variabelen tegner prøven.
export const SKRIFTNAVN: Record<Skrift, string> = {
  klassisk: "Gloock",
  myk: "Fraunces",
  lett: "Instrument Serif",
  moderne: "Bricolage Grotesque",
}
export const SKRIFTVARIABEL: Record<Skrift, string> = {
  klassisk: "var(--font-gloock)",
  myk: "var(--siden-fraunces)",
  lett: "var(--siden-instrument)",
  moderne: "var(--siden-bricolage)",
}

export const HEX = /^#[0-9a-f]{6}$/

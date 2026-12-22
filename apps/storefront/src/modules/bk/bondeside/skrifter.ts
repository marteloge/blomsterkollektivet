import { Bricolage_Grotesque, Fraunces, Instrument_Serif } from "next/font/google"

// Skriftparene bonden kan velge under «Utseende» (data-skrift). Gloock er butikkens egen og lastes i layouten.
// De tre andre lastes bare her, og uten preload: nettleseren henter bare den skriften siden faktisk bruker.
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
})
const instrument = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  preload: false,
})
const bricolage = Bricolage_Grotesque({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
})

export const skriftvariabler = `${fraunces.variable} ${instrument.variable} ${bricolage.variable}`

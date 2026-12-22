import { Bricolage_Grotesque, Fraunces, Instrument_Serif } from "next/font/google"

// Skriftene bonden kan velge for siden sin, til prøvene i «Farger og skrift». Gloock lastes allerede av butikken.
// Bare latinske tegn: siden er på norsk, svensk, dansk og engelsk.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--siden-fraunces", display: "swap" })
const instrument = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--siden-instrument", display: "swap" })
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--siden-bricolage", display: "swap" })

export const skriftklasser = `${fraunces.variable} ${instrument.variable} ${bricolage.variable}`

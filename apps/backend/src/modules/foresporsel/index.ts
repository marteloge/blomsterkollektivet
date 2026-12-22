import { Module } from "@medusajs/framework/utils"
import ForesporselService from "./service"

// FORESPØRSLENE: det kundene ønsker seg, og bøndene de har sendt det til. Se models/foresporsel.ts.
export const FORESPORSEL_MODULE = "foresporsel"

export default Module(FORESPORSEL_MODULE, { service: ForesporselService })

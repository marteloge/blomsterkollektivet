import { Module } from "@medusajs/framework/utils"
import SamtaleService from "./service"

// INNBOKSEN: samtalene mellom bøndene og kundene (src/workflows/samtale, src/lib/samtale.ts).
export const SAMTALE_MODULE = "samtale"

export default Module(SAMTALE_MODULE, { service: SamtaleService })

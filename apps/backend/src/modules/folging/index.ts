import { Module } from "@medusajs/framework/utils"
import FolgingService from "./service"

// FØLGE OG VARSLER: hvem som følger bønder, planter og nyhetsbrevet, samtykkene, og e-postene som er sendt.
// Reglene står i docs/folg-og-varsler.md.
export const FOLGING_MODULE = "folging"

export default Module(FOLGING_MODULE, { service: FolgingService })

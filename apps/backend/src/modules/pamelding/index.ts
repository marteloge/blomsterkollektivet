import { Module } from "@medusajs/framework/utils"
import PameldingService from "./service"

// PÅMELDING til kurs og andre hendelser hos bonden, når hun har valgt «Påmelding her». Gratis på alle nivåer
// (docs/prismodell.md). Betaling for plassene kommer senere (docs/teknisk-plan.md, fase 6).
export const PAMELDING_MODULE = "pamelding"

export default Module(PAMELDING_MODULE, { service: PameldingService })

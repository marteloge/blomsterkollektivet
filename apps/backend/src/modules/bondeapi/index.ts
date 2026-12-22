import { Module } from "@medusajs/framework/utils"
import BondeapiService from "./service"

// API-ET FOR BØNDENE på Premium (docs/api-og-mcp.md): nøklene, loggen over endringene, Idempotency-Key og hendelsene
// som venter på at bonden bekrefter e-posten til følgerne. Rutene ligger i src/api/bondeapi/v1.
export const BONDEAPI_MODULE = "bondeapi"

export default Module(BONDEAPI_MODULE, { service: BondeapiService })

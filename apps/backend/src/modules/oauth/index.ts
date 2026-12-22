import { Module } from "@medusajs/framework/utils"
import OauthService from "./service"

// OAUTH 2.1 for MCP-tjenesten (docs/api-og-mcp.md, «MCP»). Backend er autorisasjonsserveren: klientene (Claude,
// ChatGPT), forespørslene som venter på at bonden godkjenner, tilkoblingene hun har godkjent, kodene og tokenene.
// Rutene ligger i src/api/oauth og src/api/store/bonde/koble-til og tilkoblinger. Logikken er i src/lib/oauth.ts og
// src/workflows/oauth.
export const OAUTH_MODULE = "oauth"

export default Module(OAUTH_MODULE, { service: OauthService })

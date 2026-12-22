// TILGANGENE en nøkkel kan ha (docs/api-og-mcp.md). Bare de som har kall bak seg, kan velges. Butikken har den samme lista (apps/storefront/src/lib/bk/api-nokler.ts) for å vise den.
export const TILGANGER = [
  "side:les",
  "side:skriv",
  "hendelser:les",
  "hendelser:skriv",
  "dropp:les",
  "dropp:soknad",
  "foresporsler:les",
  // Bestillingene og pakkelisten (src/workflows/ordre). ordre:les gir navn, adresse og telefon til kundene.
  "ordre:les",
  "ordre:oppdater",
  // Omtalene og tilbakemeldingene, og svar på dem (src/workflows/vurdering). Ingen e-postadresser til kundene.
  "vurderinger:les",
  "vurderinger:svar",
] as const
export type Tilgang = (typeof TILGANGER)[number]

// Hvor endringen kom fra: Bakrommet (/admin i butikken), API-et med en nøkkel, eller MCP-tjenesten.
export const KILDER = ["bakrommet", "api", "mcp"] as const
export type Kilde = (typeof KILDER)[number]

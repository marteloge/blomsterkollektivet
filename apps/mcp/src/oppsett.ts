// OPPSETTET for MCP-tjenesten, fra miljøet (.env, se .env.template).

function krev(navn: string) {
  const verdi = process.env[navn]
  if (!verdi) {
    throw new Error(`${navn} mangler i miljøet (se apps/mcp/.env.template)`)
  }
  return verdi
}

export const PORT = Number(process.env.PORT || 9200)
// Backend: autorisasjonsserveren (/oauth) og API-et for bøndene (/bondeapi/v1).
export const BACKEND = (process.env.BACKEND_URL || "http://localhost:9000").replace(/\/+$/, "")
// Adressen klientene kobler til. Tokenene må være utstedt for akkurat denne (RFC 8707).
export const MCP_URL = new URL(krev("MCP_URL"))
// Hemmeligheten backend kjenner MCP-tjenesten på. Den samme som i apps/backend/.env.
export const TJENESTENOKKEL = krev("MCP_TJENESTE_NOKKEL")
export const TJENESTEHODE = "x-bk-mcp-tjeneste"

import { createServer } from "node:http"
import { toNodeHandler } from "@modelcontextprotocol/node"
import {
  createMcpHandler,
  getOAuthProtectedResourceMetadataUrl,
  hostHeaderValidationResponse,
  localhostAllowedHostnames,
  localhostAllowedOrigins,
  McpServer,
  oauthMetadataResponse,
  originValidationResponse,
  requireBearerAuth,
} from "@modelcontextprotocol/server"
import { hentOauthMetadata, sjekkToken } from "./backend.js"
import { MCP_URL, PORT } from "./oppsett.js"
import { INSTRUKSER, registrerVerktoy } from "./verktoy.js"

// MCP-TJENESTEN for bøndene på Premium (docs/api-og-mcp.md, «MCP»). Claude og ChatGPT kobler seg til
// MCP_URL (/mcp) med Streamable HTTP. Tjenesten tar imot tokens, men lager dem ikke: backend er
// autorisasjonsserveren, og /.well-known/oauth-protected-resource (RFC 9728) peker dit. Hver forespørsel får en ny
// McpServer med verktøyene tokenet har tilgang til, så tjenesten har ingen tilstand.

const metadataadresse = getOAuthProtectedResourceMetadataUrl(MCP_URL)

// Tokenet sjekkes hos backend på hver forespørsel, så en tilkobling som trekkes tilbake, eller en bonde som går ned
// fra Premium, mister tilgangen med en gang.
const krevToken = requireBearerAuth({
  verifier: { verifyAccessToken: sjekkToken },
  resourceMetadataUrl: metadataadresse,
  expectedResource: MCP_URL,
})

const mcp = createMcpHandler(
  async ({ authInfo }) => {
    const server = new McpServer(
      { name: "blomsterkollektivet", title: "Blomsterkollektivet", version: "1.0.0" },
      { instructions: INSTRUKSER() }
    )
    if (authInfo) {
      await registrerVerktoy(server, authInfo)
    }
    return server
  },
  { onerror: (feil) => console.error("MCP:", feil.message) }
)

// Vertsnavnene tjenesten svarer på: sitt eget, og localhost lokalt. Det stopper DNS-rebinding. Nettlesere sender
// Origin, og bare de samme vertene slipper gjennom. Claude og ChatGPT kobler seg til fra sine egne servere, uten Origin.
const verter = [...new Set([MCP_URL.hostname, ...localhostAllowedHostnames()])]
const opprinnelser = [...new Set([MCP_URL.hostname, ...localhostAllowedOrigins()])]

async function svar(foresporsel: Request): Promise<Response> {
  const avvist = hostHeaderValidationResponse(foresporsel, verter) ?? originValidationResponse(foresporsel, opprinnelser)
  if (avvist) {
    return avvist
  }
  const sti = new URL(foresporsel.url).pathname
  if (sti.startsWith("/.well-known/")) {
    // Tilgangene er de samme som autorisasjonsserveren har (tilgangene til API-et for bøndene).
    const oauthMetadata = await hentOauthMetadata()
    const metadata = oauthMetadataResponse(foresporsel, {
      oauthMetadata,
      resourceServerUrl: MCP_URL,
      scopesSupported: oauthMetadata.scopes_supported,
      resourceName: "Blomsterkollektivet",
    })
    if (metadata) {
      return metadata
    }
  }
  if (sti === MCP_URL.pathname) {
    const auth = await krevToken(foresporsel)
    if (auth instanceof Response) {
      return auth
    }
    return mcp.fetch(foresporsel, { authInfo: auth })
  }
  if (sti === "/" && foresporsel.method === "GET") {
    return new Response(`Blomsterkollektivet MCP. Koble til ${MCP_URL.href} fra Claude eller ChatGPT.\n`, {
      headers: { "content-type": "text/plain; charset=utf-8" },
    })
  }
  return new Response("Fant ikke siden.\n", { status: 404 })
}

const node = toNodeHandler({ fetch: svar }, { onerror: (feil) => console.error("HTTP:", feil.message) })
const http = createServer((req, res) => void node(req, res))
http.listen(PORT, () => console.log(`MCP-tjenesten svarer på ${MCP_URL.href} (port ${PORT})`))

const stopp = async () => {
  http.close()
  await mcp.close()
  process.exit(0)
}
process.on("SIGINT", stopp)
process.on("SIGTERM", stopp)

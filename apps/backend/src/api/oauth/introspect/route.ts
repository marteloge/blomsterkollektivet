import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { bondenKanBrukeMcp, fraMcpTjenesten, lesTilgangstoken, svarOauthFeil, utsteder } from "../../../lib/oauth"

// POST /oauth/introspect (RFC 7662), bare for MCP-tjenesten (x-bk-mcp-tjeneste). Sier om et tilgangstoken virker nå:
// det finnes, er ikke gått ut, er utstedt for MCP-tjenesten, tilkoblingen er ikke trukket tilbake, og bonden er
// godkjent og på Premium. Står ikke i metadataene, for det er ikke for klientene.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "no-store")
  if (!fraMcpTjenesten(req)) {
    return svarOauthFeil(res, 401, "invalid_client", "Bare for MCP-tjenesten.")
  }
  const kropp = (req.body ?? {}) as Record<string, unknown>
  const token = kropp.token
  const kontekst = typeof token === "string" ? await lesTilgangstoken(req.scope, token) : null
  if (!kontekst || !(await bondenKanBrukeMcp(req.scope, kontekst.kunde_id, kontekst.bonde_id))) {
    return res.json({ active: false })
  }
  res.json({
    active: true,
    scope: kontekst.tilganger.join(" "),
    client_id: kontekst.client_id,
    token_type: "Bearer",
    exp: Math.floor(kontekst.expires.getTime() / 1000),
    aud: kontekst.resource,
    iss: utsteder(),
    sub: kontekst.bonde_id,
    tilkobling_id: kontekst.tilkobling_id,
  })
}

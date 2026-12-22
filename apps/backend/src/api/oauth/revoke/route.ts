import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { autentiserKlient, hashAv, svarOauthFeil } from "../../../lib/oauth"
import { tilbakekallOauthTokenWorkflow } from "../../../workflows/oauth/token"

// POST /oauth/revoke (RFC 7009). Klienten trekker tilbake et tilgangstoken eller et fornyingstoken, og med det
// alle tokenene fra samme godkjenning. Svaret er 200 også når tokenet er ukjent.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const kropp = (req.body ?? {}) as Record<string, unknown>
  const klient = await autentiserKlient(req.scope, req, kropp)
  if (!klient) {
    return svarOauthFeil(res, 401, "invalid_client", "Ukjent klient, eller feil hemmelighet.")
  }
  if (typeof kropp.token !== "string" || !kropp.token || kropp.token.length > 200) {
    return svarOauthFeil(res, 400, "invalid_request", "token må være med.")
  }
  await tilbakekallOauthTokenWorkflow(req.scope).run({ input: { hash: hashAv(kropp.token), klient_id: klient.id } })
  res.setHeader("Cache-Control", "no-store")
  res.status(200).json({})
}

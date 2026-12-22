import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  autentiserKlient,
  hashAv,
  lagHemmelighet,
  normaliserRessurs,
  oauthKodeFra,
  PREFIKS,
  svarOauthFeil,
} from "../../../lib/oauth"
import { fornyOauthTokenWorkflow, veksleOauthKodeWorkflow } from "../../../workflows/oauth/token"

const tekst = (verdi: unknown) => (typeof verdi === "string" && verdi.length <= 2000 ? verdi : null)

// POST /oauth/token (OAuth 2.1, 3.2), application/x-www-form-urlencoded eller JSON.
// grant_type=authorization_code: koden fra /oauth/authorize, med code_verifier (PKCE S256).
// grant_type=refresh_token: et nytt par. Det gamle fornyingstokenet virker ikke mer (rotasjon).
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const kropp = (req.body ?? {}) as Record<string, unknown>
  const klient = await autentiserKlient(req.scope, req, kropp)
  if (!klient) {
    if (req.get("authorization")?.startsWith("Basic")) {
      res.setHeader("WWW-Authenticate", 'Basic realm="oauth"')
    }
    return svarOauthFeil(res, 401, "invalid_client", "Ukjent klient, eller feil hemmelighet.")
  }
  const sendtRessurs = tekst(kropp.resource)
  const resource = sendtRessurs === null ? null : normaliserRessurs(sendtRessurs)
  if (sendtRessurs !== null && resource === null) {
    return svarOauthFeil(res, 400, "invalid_target", "resource er ikke en gyldig adresse.")
  }

  const tilgang = lagHemmelighet(PREFIKS.tilgang)
  const fornying = lagHemmelighet(PREFIKS.fornying)
  const hasher = { tilgang_hash: hashAv(tilgang), ny_fornying_hash: hashAv(fornying) }
  try {
    let svar: { tilganger: string[]; expires_in: number }
    if (kropp.grant_type === "authorization_code") {
      const kode = tekst(kropp.code)
      const code_verifier = tekst(kropp.code_verifier)
      if (!kode || !code_verifier) {
        return svarOauthFeil(res, 400, "invalid_request", "code og code_verifier må være med.")
      }
      ;({ result: svar } = await veksleOauthKodeWorkflow(req.scope).run({
        input: {
          ...hasher,
          kode_hash: hashAv(kode),
          klient_id: klient.id,
          redirect_uri: tekst(kropp.redirect_uri),
          code_verifier,
          resource,
        },
      }))
    } else if (kropp.grant_type === "refresh_token") {
      const gammel = tekst(kropp.refresh_token)
      if (!gammel) {
        return svarOauthFeil(res, 400, "invalid_request", "refresh_token må være med.")
      }
      const scope = tekst(kropp.scope)
      ;({ result: svar } = await fornyOauthTokenWorkflow(req.scope).run({
        input: {
          ...hasher,
          fornying_hash: hashAv(gammel),
          klient_id: klient.id,
          scope: scope ? scope.split(" ").filter(Boolean) : null,
          resource,
        },
      }))
    } else {
      return svarOauthFeil(res, 400, "unsupported_grant_type", "Bare authorization_code og refresh_token støttes.")
    }
    res.setHeader("Cache-Control", "no-store")
    res.setHeader("Pragma", "no-cache")
    res.json({
      access_token: tilgang,
      token_type: "Bearer",
      expires_in: svar.expires_in,
      refresh_token: fornying,
      scope: svar.tilganger.join(" "),
    })
  } catch (feil) {
    const oauth = oauthKodeFra(feil)
    if (!oauth) {
      throw feil
    }
    svarOauthFeil(res, 400, oauth.kode, oauth.beskrivelse)
  }
}

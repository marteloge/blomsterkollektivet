import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lagGrenseMedVentetid, avsender } from "../../../lib/grense"
import { butikkadresse } from "../../../lib/butikk"
import {
  CHALLENGE_FORM,
  erTilgang,
  feilside,
  finnRedirect,
  gyldigKlientdokumentadresse,
  hentKlientdokument,
  mcpAdresse,
  normaliserRessurs,
  svaradresse,
} from "../../../lib/oauth"
import { TILGANGER } from "../../../modules/bondeapi/models/felles"
import { OAUTH_MODULE } from "../../../modules/oauth"
import type OauthService from "../../../modules/oauth/service"
import { lagreOauthKlientdokumentWorkflow } from "../../../workflows/oauth/klient"
import { nyOauthForesporselWorkflow } from "../../../workflows/oauth/samtykke"

// Hver forespørsel lager en rad, så samme avsender får lage 30 i minuttet.
const perAvsender = lagGrenseMedVentetid(30, 60_000)

const tekst = (verdi: unknown) => (typeof verdi === "string" ? verdi : undefined)

// GET /oauth/authorize (OAuth 2.1, 4.1.1)
// Kontrollerer klienten og forespørselen, tar vare på den, og sender bonden til /admin/koble-til i butikken, der hun
// logger inn som vanlig og godkjenner eller avviser. Er klienten eller adressen ukjent, sendes hun ikke tilbake til
// den, men får en feilside her. Andre feil går tilbake til klienten med error, state og iss.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  if (perAvsender(avsender(req))) {
    return feilside(res, "For mange forsøk på kort tid. Vent et minutt.")
  }
  const client_id = tekst(req.query.client_id)
  if (!client_id || client_id.length > 2000) {
    return feilside(res, "Forespørselen mangler client_id.")
  }
  const oauth: OauthService = req.scope.resolve(OAUTH_MODULE)
  let [klient] = await oauth.listOauthKlients({ client_id }, { take: 1 })

  // CLIENT ID METADATA DOCUMENT: client_id er en https-adresse. Dokumentet hentes første gang, og igjen når det
  // er gått ut.
  if (client_id.startsWith("https://")) {
    if (!gyldigKlientdokumentadresse(client_id)) {
      return feilside(res, "client_id er ikke en gyldig adresse til et klientdokument.")
    }
    if (!klient || !klient.gyldig_til || new Date(klient.gyldig_til).getTime() <= Date.now()) {
      try {
        const dokument = await hentKlientdokument(client_id)
        await lagreOauthKlientdokumentWorkflow(req.scope).run({ input: dokument })
        ;[klient] = await oauth.listOauthKlients({ client_id }, { take: 1 })
      } catch (feil) {
        return feilside(res, `Klientdokumentet kunne ikke brukes: ${(feil as Error).message}.`)
      }
    }
  }
  if (!klient) {
    return feilside(res, "Ukjent klient. Appen må registrere seg på nytt.")
  }
  const redirect_uri = finnRedirect(klient.redirect_uris as unknown as string[], tekst(req.query.redirect_uri))
  if (!redirect_uri) {
    return feilside(res, "redirect_uri er ikke registrert for denne klienten.")
  }

  const state = tekst(req.query.state) ?? null
  const tilbake = (error: string, error_description: string) =>
    res.redirect(302, svaradresse(redirect_uri, { error, error_description, state }))

  if (state !== null && state.length > 1000) {
    return tilbake("invalid_request", "state er for lang.")
  }
  if (req.query.response_type !== "code") {
    return tilbake("unsupported_response_type", "Bare response_type=code støttes.")
  }
  const code_challenge = tekst(req.query.code_challenge)
  if (req.query.code_challenge_method !== "S256" || !code_challenge || !CHALLENGE_FORM.test(code_challenge)) {
    return tilbake("invalid_request", "PKCE med code_challenge_method=S256 er påkrevd.")
  }
  // Det finnes én ressurs, MCP-tjenesten. Ber klienten om en annen, er det en feil (RFC 8707).
  const sendtRessurs = tekst(req.query.resource)
  const resource = mcpAdresse()
  if (sendtRessurs !== undefined && normaliserRessurs(sendtRessurs) !== resource) {
    return tilbake("invalid_target", "Ukjent resource. Bruk adressen til MCP-tjenesten.")
  }
  // Ukjente tilganger overses. Ber klienten ikke om noen vi kjenner, gjelder alle, og bonden velger selv.
  const bedt = (tekst(req.query.scope) ?? "").split(" ").filter(erTilgang)
  const tilganger = bedt.length ? [...new Set(bedt)] : [...TILGANGER]

  const { result: id } = await nyOauthForesporselWorkflow(req.scope).run({
    input: { klient_id: klient.id, redirect_uri, state, code_challenge, resource, tilganger },
  })
  res.setHeader("Cache-Control", "no-store")
  res.redirect(302, `${butikkadresse()}/admin/koble-til?foresporsel=${encodeURIComponent(id)}`)
}

import { randomBytes } from "node:crypto"
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { avsender, lagGrenseMedVentetid } from "../../../lib/grense"
import { gyldigRedirect, hashAv, lagHemmelighet, PREFIKS, rensNavn, svarOauthFeil } from "../../../lib/oauth"
import { registrerOauthKlientWorkflow } from "../../../workflows/oauth/klient"

// Hvem som helst kan registrere en klient, så samme avsender får gjøre det 20 ganger i timen. Klienter som aldri
// ble koblet til noe, ryddes bort etter 30 dager (src/jobs/rydd-oauth.ts).
const perAvsender = lagGrenseMedVentetid(20, 60 * 60_000)

const registreringSkjema = z.object({
  redirect_uris: z.array(z.string()).min(1).max(10),
  client_name: z.string().max(500).optional(),
  client_uri: z.string().max(500).optional(),
  grant_types: z.array(z.string()).max(10).optional(),
  response_types: z.array(z.string()).max(10).optional(),
  token_endpoint_auth_method: z.string().optional(),
})

const METODER = ["none", "client_secret_post", "client_secret_basic"] as const
const TYPER = ["authorization_code", "refresh_token"]

// POST /oauth/register (RFC 7591). Dynamisk registrering for klienter som ikke bruker et klientdokument.
// Adressene må være https eller localhost. Ber klienten om en hemmelighet (client_secret_post eller
// client_secret_basic, som er standard), får den en, og den vises bare her.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  if (perAvsender(avsender(req))) {
    return svarOauthFeil(res, 429, "too_many_requests", "For mange registreringer. Prøv igjen om en time.")
  }
  const tolket = registreringSkjema.safeParse(req.body ?? {})
  if (!tolket.success) {
    return svarOauthFeil(res, 400, "invalid_client_metadata", "Registreringen må ha redirect_uris, og feltene må ha riktig form.")
  }
  const inn = tolket.data
  if (!inn.redirect_uris.every(gyldigRedirect)) {
    return svarOauthFeil(res, 400, "invalid_redirect_uri", "Hver redirect_uri må være https, eller http til localhost, uten fragment.")
  }
  const metode = (inn.token_endpoint_auth_method ?? "client_secret_basic") as (typeof METODER)[number]
  if (!METODER.includes(metode)) {
    return svarOauthFeil(res, 400, "invalid_client_metadata", "token_endpoint_auth_method må være none, client_secret_post eller client_secret_basic.")
  }
  if (inn.grant_types?.some((t) => !TYPER.includes(t)) || inn.response_types?.some((t) => t !== "code")) {
    return svarOauthFeil(res, 400, "invalid_client_metadata", "Bare authorization_code, refresh_token og response_type code støttes.")
  }
  const client_id = `bkk_${randomBytes(16).toString("base64url")}`
  const hemmelighet = metode === "none" ? null : lagHemmelighet(PREFIKS.hemmelighet)
  const navn = rensNavn(inn.client_name) ?? new URL(inn.redirect_uris[0]).host
  const klient_uri = inn.client_uri?.startsWith("https://") ? inn.client_uri : null
  const { result } = await registrerOauthKlientWorkflow(req.scope).run({
    input: {
      client_id,
      navn,
      redirect_uris: inn.redirect_uris,
      klient_uri,
      auth_metode: metode,
      secret_hash: hemmelighet ? hashAv(hemmelighet) : null,
    },
  })
  res.setHeader("Cache-Control", "no-store")
  res.status(201).json({
    client_id,
    client_id_issued_at: Math.floor(new Date(result.opprettet).getTime() / 1000),
    client_name: navn,
    redirect_uris: inn.redirect_uris,
    ...(klient_uri ? { client_uri: klient_uri } : {}),
    grant_types: TYPER,
    response_types: ["code"],
    token_endpoint_auth_method: metode,
    ...(hemmelighet ? { client_secret: hemmelighet, client_secret_expires_at: 0 } : {}),
  })
}

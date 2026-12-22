import { createHash } from "node:crypto"
import { type AuthInfo, OAuthError, OAuthErrorCode, type OAuthMetadata } from "@modelcontextprotocol/server"
import { BACKEND, TJENESTEHODE, TJENESTENOKKEL } from "./oppsett.js"

// KALLENE TIL BACKEND. MCP-tjenesten har ingen egen logikk: den sjekker tokenet hos backend (/oauth/introspect) og
// kaller API-et for bøndene med det samme tokenet og hemmeligheten sin, så tilgangene, reglene og loggen er de samme
// som i Bakrommet og for en nøkkel (docs/api-og-mcp.md, prinsipp 1).

const API = `${BACKEND}/bondeapi/v1`

// TOKENET. Backend svarer active: false når tokenet er ukjent, gått ut, utstedt for en annen ressurs, når
// tilkoblingen er trukket tilbake, eller når bonden ikke lenger er på Premium. Da svarer tjenesten 401, og
// KI-tjenesten ber bonden koble til på nytt.
export async function sjekkToken(token: string): Promise<AuthInfo> {
  const svar = await fetch(`${BACKEND}/oauth/introspect`, {
    method: "POST",
    headers: { "content-type": "application/json", [TJENESTEHODE]: TJENESTENOKKEL },
    body: JSON.stringify({ token }),
  })
  if (!svar.ok) {
    throw new Error(`Backend svarte ${svar.status} på /oauth/introspect`)
  }
  const info = (await svar.json()) as {
    active: boolean
    scope?: string
    client_id?: string
    exp?: number
    aud?: string
    sub?: string
    tilkobling_id?: string
  }
  if (!info.active || !info.aud || !info.exp || !info.client_id) {
    throw new OAuthError(OAuthErrorCode.InvalidToken, "Tilkoblingen virker ikke. Koble til på nytt.")
  }
  return {
    token,
    clientId: info.client_id,
    scopes: (info.scope ?? "").split(" ").filter(Boolean),
    expiresAt: info.exp,
    resource: new URL(info.aud),
    extra: { bonde_id: info.sub, tilkobling_id: info.tilkobling_id },
  }
}

// Det som hentes fra backend og endres sjelden, hentes på nytt etter fem minutter.
const FEM_MINUTTER = 5 * 60 * 1000

function mellomlagret<T>(adresse: string) {
  let lagret: { verdi: T; hentet: number } | null = null
  return async () => {
    if (lagret && Date.now() - lagret.hentet < FEM_MINUTTER) {
      return lagret.verdi
    }
    const svar = await fetch(adresse)
    if (!svar.ok) {
      throw new Error(`Backend svarte ${svar.status} på ${adresse}`)
    }
    lagret = { verdi: (await svar.json()) as T, hentet: Date.now() }
    return lagret.verdi
  }
}

// Metadataene til autorisasjonsserveren, som MCP-tjenesten også viser på sin egen /.well-known/oauth-authorization-server
// for klienter som leter der.
export const hentOauthMetadata = mellomlagret<OAuthMetadata>(`${BACKEND}/.well-known/oauth-authorization-server`)

// Beskrivelsen av API-et. Skjemaene for det verktøyene sender inn, hentes herfra, så de alltid er de samme som
// backend kontrollerer mot.
export type JsonSkjema = { type?: string | string[]; properties?: Record<string, JsonSkjema>; required?: string[]; [felt: string]: unknown }
type Openapi = {
  paths: Record<
    string,
    Record<
      string,
      {
        parameters?: { name: string; schema?: JsonSkjema }[]
        requestBody?: { content: { "application/json": { schema: JsonSkjema } } }
      }
    >
  >
}
export const hentOpenapi = mellomlagret<Openapi>(`${API}/openapi.json`)

export async function kroppsskjema(sti: string, metode: "post" | "patch") {
  const skjema = (await hentOpenapi()).paths[sti]?.[metode]?.requestBody?.content["application/json"].schema
  if (!skjema) {
    throw new Error(`Fant ikke skjemaet for ${metode.toUpperCase()} ${sti} i openapi.json`)
  }
  return skjema
}

export async function sidedeler() {
  const del = (await hentOpenapi()).paths["/side/deler/{del}"]?.patch?.parameters?.find((p) => p.name === "del")
  return ((del?.schema?.enum as string[] | undefined) ?? []).filter(Boolean)
}

// ET KALL TIL API-ET. Feilene fra API-et har formen { feil: { kode, melding } }, og meldingen er på språket bonden
// har valgt. Den går rett videre til KI-en.
export type Apisvar = { ok: true; data: Record<string, unknown> } | { ok: false; status: number; kode: string; melding: string }

export async function kallApi(
  token: string,
  metode: "GET" | "POST" | "PATCH",
  sti: string,
  valg: { kropp?: unknown; query?: Record<string, string | number | undefined>; idempotens?: string } = {}
): Promise<Apisvar> {
  const url = new URL(`${API}${sti}`)
  for (const [navn, verdi] of Object.entries(valg.query ?? {})) {
    if (verdi !== undefined) {
      url.searchParams.set(navn, String(verdi))
    }
  }
  const svar = await fetch(url, {
    method: metode,
    headers: {
      authorization: `Bearer ${token}`,
      [TJENESTEHODE]: TJENESTENOKKEL,
      ...(valg.kropp === undefined ? {} : { "content-type": "application/json" }),
      ...(valg.idempotens ? { "idempotency-key": valg.idempotens } : {}),
    },
    body: valg.kropp === undefined ? undefined : JSON.stringify(valg.kropp),
  })
  const data = (await svar.json().catch(() => null)) as Record<string, unknown> | null
  if (svar.ok && data) {
    return { ok: true, data }
  }
  const feil = (data?.feil ?? {}) as { kode?: string; melding?: string }
  return {
    ok: false,
    status: svar.status,
    kode: feil.kode ?? "ukjent",
    melding: feil.melding ?? `API-et svarte ${svar.status}.`,
  }
}

// IDEMPOTENCY-KEY for det som lager noe: det samme verktøyet med det samme innholdet gir det samme svaret igjen i et
// døgn, i stedet for to kurs eller to søknader når KI-en prøver igjen.
export const idempotensnokkel = (verktoy: string, innhold: unknown) =>
  `mcp-${verktoy}-${createHash("sha256").update(JSON.stringify(innhold)).digest("hex").slice(0, 40)}`

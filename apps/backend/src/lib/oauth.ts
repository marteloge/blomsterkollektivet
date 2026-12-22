import { createHash, randomBytes, timingSafeEqual } from "node:crypto"
import { lookup as dnsOppslag, type LookupAddress } from "node:dns"
import { request as httpsForesporsel } from "node:https"
import { BlockList, isIP } from "node:net"
import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { TILGANGER, type Tilgang } from "../modules/bondeapi/models/felles"
import { OAUTH_MODULE } from "../modules/oauth"
import type OauthService from "../modules/oauth/service"
import { harTilgang, lesAbonnement } from "./niva"

// OAUTH 2.1 FOR MCP-TJENESTEN (docs/api-og-mcp.md, «MCP»). Backend er autorisasjonsserveren for MCP-tjenesten i
// apps/mcp. Her ligger oppsettet, tokenene, kontrollen av klientene og adressene deres, og kontrollen av et
// tilgangstoken. Den samme kontrollen brukes av /oauth/introspect (MCP-tjenesten) og av /bondeapi/v1 (src/lib/bondeapi.ts),
// så tilgangene og loggen er de samme som for en nøkkel.

// ADRESSENE leses når de trengs, ikke når filen lastes, så miljøet alltid er satt.
// Utstederen er adressen til backend slik klientene ser den. Den står i metadataene og i svaret fra /oauth/authorize.
export const utsteder = () => (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 9000}`).replace(/\/+$/, "")
// MCP-tjenesten. Tokenene utstedes bare for den (RFC 8707), og den er den eneste ressursen.
export const mcpAdresse = () => normaliserRessurs(process.env.MCP_URL || "http://localhost:9200/mcp") ?? ""
export const butikkadresse = () => (process.env.STOREFRONT_URL || "http://localhost:8000").replace(/\/+$/, "")

// Hemmeligheten MCP-tjenesten sender i x-bk-mcp-tjeneste. Uten den i miljøet virker verken /oauth/introspect eller
// tokenene mot /bondeapi: da stenges alt, i stedet for å åpnes.
export const TJENESTEHODE = "x-bk-mcp-tjeneste"

// TILGANGENE er de samme som for nøklene (src/modules/bondeapi/models/felles.ts), og brukes som scope.
// Tilgangene med personopplysninger om kundene krysses av for seg, med en advarsel (docs/api-og-mcp.md, «Personvern»).
// Bare de som finnes i TILGANGER, kan gis.
export const PERSONTILGANGER: readonly string[] = ["ordre:les"]
export const erTilgang = (verdi: string): verdi is Tilgang => (TILGANGER as readonly string[]).includes(verdi)

// LEVETIDENE. Tilgangstokenet er kort, så et token som kommer på avveie, ikke virker lenge. Fornyingstokenet byttes
// ved hver bruk, og en tilkobling som ikke brukes på 30 dager, må godkjennes på nytt.
export const LEVETID = {
  foresporsel: 30 * 60 * 1000,
  kode: 10 * 60 * 1000,
  tilgang: 60 * 60 * 1000,
  fornying: 30 * 24 * 60 * 60 * 1000,
}

// TOKENENE: et kjent prefiks og 32 tilfeldige byte (43 tegn base64url). Så mye tilfeldighet trenger ingen langsom
// hash. Bare SHA-256 lagres, og tokenet finnes med hashen.
export const PREFIKS = { kode: "bkac_", tilgang: "bkat_", fornying: "bkrt_", hemmelighet: "bkcs_" } as const
export const OAUTH_TOKENFORM = /^bkat_[A-Za-z0-9_-]{43}$/
export const lagHemmelighet = (prefiks: string) => `${prefiks}${randomBytes(32).toString("base64url")}`
export const hashAv = (verdi: string) => createHash("sha256").update(verdi).digest("hex")

function likTekst(a: string, b: string) {
  const x = Buffer.from(hashAv(a))
  const y = Buffer.from(hashAv(b))
  return timingSafeEqual(x, y)
}

// PKCE (S256): base64url av SHA-256 av code_verifier skal være code_challenge.
export const PKCE_FORM = /^[A-Za-z0-9\-._~]{43,128}$/
export const CHALLENGE_FORM = /^[A-Za-z0-9_-]{43}$/
export const pkceStemmer = (verifier: string, challenge: string) =>
  PKCE_FORM.test(verifier) && likTekst(createHash("sha256").update(verifier).digest("base64url"), challenge)

// RESSURSEN (RFC 8707): skjema og vert med små bokstaver, uten fragment og uten skråstrek til slutt.
export function normaliserRessurs(verdi: string) {
  try {
    const url = new URL(verdi)
    if (url.hash || verdi.includes("#") || !["https:", "http:"].includes(url.protocol)) {
      return null
    }
    return `${url.protocol}//${url.host}${url.pathname}`.replace(/\/+$/, "") + url.search
  } catch {
    return null
  }
}

// ADRESSENE KLIENTEN KAN SENDES TILBAKE TIL. Bare https, eller http til denne maskinen (localhost), slik MCP krever.
// Ingen fragment og ingen brukernavn eller passord i adressen.
const LOOPBACK = ["localhost", "127.0.0.1", "[::1]"]
export const erLoopback = (url: URL) => LOOPBACK.includes(url.hostname)

export function gyldigRedirect(verdi: unknown): verdi is string {
  if (typeof verdi !== "string" || verdi.length > 2000) {
    return false
  }
  try {
    const url = new URL(verdi)
    if (url.hash || verdi.includes("#") || url.username || url.password) {
      return false
    }
    return url.protocol === "https:" || (url.protocol === "http:" && erLoopback(url))
  } catch {
    return false
  }
}

// Adressen må være lik en av de registrerte, tegn for tegn. Til denne maskinen kan porten være en annen, for
// programmer på maskinen får en ledig port når de starter (OAuth 2.1, 8.4.2).
export function finnRedirect(registrerte: string[], sendt: string | undefined) {
  if (sendt === undefined) {
    return registrerte.length === 1 ? registrerte[0] : null
  }
  if (registrerte.includes(sendt)) {
    return sendt
  }
  if (!gyldigRedirect(sendt)) {
    return null
  }
  const url = new URL(sendt)
  if (url.protocol !== "http:" || !erLoopback(url)) {
    return null
  }
  const utenPort = (adresse: URL) => `${adresse.protocol}//${adresse.hostname}${adresse.pathname}${adresse.search}`
  return registrerte.some((r) => gyldigRedirect(r) && new URL(r).protocol === "http:" && utenPort(new URL(r)) === utenPort(url))
    ? sendt
    : null
}

export const vertFor = (adresse: string) => {
  try {
    return new URL(adresse).host
  } catch {
    return adresse
  }
}

// METADATAENE for autorisasjonsserveren (RFC 8414), på /.well-known/oauth-authorization-server.
export function oauthMetadata() {
  const her = utsteder()
  return {
    issuer: her,
    authorization_endpoint: `${her}/oauth/authorize`,
    token_endpoint: `${her}/oauth/token`,
    registration_endpoint: `${her}/oauth/register`,
    revocation_endpoint: `${her}/oauth/revoke`,
    response_types_supported: ["code"],
    response_modes_supported: ["query"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
    revocation_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
    scopes_supported: [...TILGANGER],
    client_id_metadata_document_supported: true,
    authorization_response_iss_parameter_supported: true,
    service_documentation: `${butikkadresse()}/admin/ki`,
  }
}

// FEILENE fra /oauth har formen i OAuth (RFC 6749, 5.2): { error, error_description }. Beskrivelsen er på norsk,
// for det er bonden som ser den hvis KI-tjenesten viser den.
export function svarOauthFeil(res: MedusaResponse, status: number, error: string, beskrivelse: string) {
  res.setHeader("Cache-Control", "no-store")
  res.status(status).json({ error, error_description: beskrivelse })
}

// Feilene arbeidsflytene i src/workflows/oauth kaster, med typen som OAuth-kode. Medusa tar med typen og meldingen
// videre, men på et vanlig objekt, ikke en Error.
const OAUTH_KODER = ["invalid_request", "invalid_client", "invalid_grant", "invalid_scope", "invalid_target", "access_denied"]
export const oauthFeil = (kode: string, beskrivelse: string) => new MedusaError(kode as never, beskrivelse)
export function oauthKodeFra(feil: unknown) {
  if (!feil || typeof feil !== "object" || !("type" in feil) || typeof feil.type !== "string") {
    return null
  }
  const beskrivelse = "message" in feil && typeof feil.message === "string" ? feil.message : ""
  return OAUTH_KODER.includes(feil.type) ? { kode: feil.type, beskrivelse } : null
}

// CORS for /oauth og metadataene. Klienter som kjører i nettleseren (som MCP Inspector), må kunne lese svarene.
// Ingen informasjonskapsler brukes her, så alle opprinnelser kan få svar.
export function oauthCors(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  res.setHeader("Access-Control-Allow-Origin", "*")
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, MCP-Protocol-Version")
  res.setHeader("Access-Control-Max-Age", "600")
  if (req.method === "OPTIONS") {
    res.status(204).end()
    return
  }
  next()
}

// /.well-known/oauth-authorization-server. Den har ingen egen rutefil, for mapper som begynner med punktum, blir
// ikke med når backend bygges.
export function oauthMetadataRute(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  if (req.method !== "GET") {
    return next()
  }
  res.setHeader("Cache-Control", "public, max-age=300")
  res.json(oauthMetadata())
}

// HEMMELIGHETEN FRA MCP-TJENESTEN. Lik lengde er ikke nødvendig: begge sider hashes før de sammenlignes.
export function fraMcpTjenesten(req: MedusaRequest) {
  const riktig = process.env.MCP_TJENESTE_NOKKEL ?? ""
  const sendt = req.get(TJENESTEHODE) ?? ""
  return riktig.length >= 32 && likTekst(sendt, riktig)
}

// CLIENT ID METADATA DOCUMENT. client_id er en https-adresse, og dokumentet der beskriver klienten. Dokumentet hentes
// fra en adresse hvem som helst kan velge, så hentingen er stram (SSRF): bare https, bare et vertsnavn (ikke en
// IP-adresse), bare offentlige adresser (sjekket på det DNS faktisk svarer, så en omdirigering i DNS ikke slipper
// forbi), ingen videresending, fem sekunder og 5 KB.
const PRIVATE = new BlockList()
for (const [adresse, prefiks] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  PRIVATE.addSubnet(adresse, prefiks, "ipv4")
}
// IPv4 skrevet som IPv6 (::ffff:10.0.0.1) treffes av reglene for IPv4 over. En egen regel for ::ffff:0:0/96 ville
// stengt alle IPv4-adresser, for BlockList sjekker IPv4 mot den også.
for (const [adresse, prefiks] of [
  ["::", 128],
  ["::1", 128],
  ["64:ff9b::", 96],
  ["100::", 64],
  ["2001:db8::", 32],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const) {
  PRIVATE.addSubnet(adresse, prefiks, "ipv6")
}
const erPrivat = (adresse: LookupAddress) => PRIVATE.check(adresse.address, adresse.family === 6 ? "ipv6" : "ipv4")

type Oppslagssvar = (feil: Error | null, adresse: string | LookupAddress[], familie?: number) => void

function offentligOppslag(vert: string, valg: { all?: boolean }, svar: Oppslagssvar) {
  dnsOppslag(vert, { all: true }, (feil, adresser) => {
    if (feil) {
      return svar(feil, [])
    }
    if (!adresser.length || adresser.some(erPrivat)) {
      return svar(new Error("Adressen peker til et privat nett"), [])
    }
    return valg.all ? svar(null, adresser) : svar(null, adresser[0].address, adresser[0].family)
  })
}

const MAKS_DOKUMENT = 5 * 1024
const HENTETID = 5000

export function gyldigKlientdokumentadresse(verdi: string) {
  if (verdi.length > 2000 || !verdi.startsWith("https://")) {
    return false
  }
  try {
    const url = new URL(verdi)
    return (
      url.protocol === "https:" &&
      url.pathname.length > 1 &&
      !url.hash &&
      !url.username &&
      !url.password &&
      !isIP(url.hostname.replace(/^\[|\]$/g, "")) &&
      url.hostname.includes(".") &&
      // Ingen «.» eller «..» i stien, så adressen er den samme som den som hentes (CIMD, 3).
      !/(^|\/)\.\.?(\/|$)/.test(url.pathname) &&
      url.href === verdi
    )
  } catch {
    return false
  }
}

// Promise.withResolvers finnes ikke i ES2021, som backend bygges for (tsconfig.json).
function hentTekst(adresse: string): Promise<{ tekst: string; maksAlder: number | null }> {
  return new Promise((lykkes, feiler) => {
    const foresporsel = httpsForesporsel(
      adresse,
      {
        method: "GET",
        headers: { Accept: "application/json", "User-Agent": "Blomsterkollektivet-OAuth/1" },
        lookup: offentligOppslag as never,
        timeout: HENTETID,
      },
      (svar) => {
        if (svar.statusCode !== 200) {
          svar.resume()
          return feiler(new Error(`Svarte ${svar.statusCode}`))
        }
        const deler: Buffer[] = []
        let lengde = 0
        svar.on("data", (del: Buffer) => {
          lengde += del.length
          if (lengde > MAKS_DOKUMENT) {
            foresporsel.destroy(new Error("Dokumentet er for stort"))
            return
          }
          deler.push(del)
        })
        svar.on("end", () => {
          const alder = /max-age=(\d+)/.exec(String(svar.headers["cache-control"] ?? ""))?.[1]
          lykkes({ tekst: Buffer.concat(deler).toString("utf8"), maksAlder: alder ? Number(alder) : null })
        })
        svar.on("error", feiler)
      }
    )
    foresporsel.on("timeout", () => foresporsel.destroy(new Error("Brukte for lang tid")))
    foresporsel.on("error", feiler)
    foresporsel.end()
  })
}

export type Klientdokument = {
  client_id: string
  navn: string
  redirect_uris: string[]
  klient_uri: string | null
  gyldig_til: Date
}

const ugyldigDokument = (forklaring: string) => new MedusaError(MedusaError.Types.INVALID_DATA, forklaring)

// Henter og kontrollerer dokumentet. Kaster en feil med en norsk forklaring når det ikke kan brukes.
export async function hentKlientdokument(client_id: string): Promise<Klientdokument> {
  const { tekst, maksAlder } = await hentTekst(client_id)
  let dokument: Record<string, unknown>
  try {
    dokument = JSON.parse(tekst)
  } catch {
    throw ugyldigDokument("Dokumentet er ikke gyldig JSON")
  }
  if (dokument.client_id !== client_id) {
    throw ugyldigDokument("client_id i dokumentet er ikke lik adressen")
  }
  const redirects = dokument.redirect_uris
  if (!Array.isArray(redirects) || !redirects.length || redirects.length > 10 || !redirects.every(gyldigRedirect)) {
    throw ugyldigDokument("redirect_uris mangler, eller har en adresse som ikke er https eller localhost")
  }
  // Token-endepunktet godtar bare «none» (PKCE uten hemmelighet) for et dokument. Dokumentet kan liste flere metoder
  // (token_endpoint_auth_methods_supported, MCP SEP-3149, slik ChatGPT gjør), og da brukes «none» når den er blant
  // dem. Den gamle enkeltverdien gjelder bare når lista mangler.
  const metoder = Array.isArray(dokument.token_endpoint_auth_methods_supported)
    ? dokument.token_endpoint_auth_methods_supported
    : [dokument.token_endpoint_auth_method ?? "none"]
  if (!metoder.includes("none")) {
    throw ugyldigDokument("Klienten må kunne bruke token_endpoint_auth_method none (PKCE uten hemmelighet)")
  }
  // Mellom ett minutt og et døgn, en time om dokumentet ikke sier noe.
  const sekunder = Math.min(Math.max(maksAlder ?? 3600, 60), 24 * 3600)
  return {
    client_id,
    navn: rensNavn(dokument.client_name) ?? new URL(client_id).host,
    redirect_uris: redirects,
    klient_uri: typeof dokument.client_uri === "string" && dokument.client_uri.startsWith("https://") ? dokument.client_uri.slice(0, 500) : null,
    gyldig_til: new Date(Date.now() + sekunder * 1000),
  }
}

// Navnet klienten oppgir, uten kontrolltegn og høyst 80 tegn.
export function rensNavn(verdi: unknown) {
  if (typeof verdi !== "string") {
    return null
  }
  const navn = verdi.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim()
  return navn ? navn.slice(0, 80) : null
}

// KLIENTENS HEMMELIGHET på /oauth/token og /oauth/revoke: i Authorization (client_secret_basic) eller i innholdet
// (client_secret_post). Gir client_id og hemmeligheten som ble sendt, eller null når det som ble sendt ikke henger
// sammen.
export function klientFraForesporsel(req: MedusaRequest, kropp: Record<string, unknown>) {
  const basic = req.get("authorization")?.match(/^Basic\s+(\S+)$/i)?.[1]
  if (basic) {
    const tekst = Buffer.from(basic, "base64").toString("utf8")
    const skille = tekst.indexOf(":")
    if (skille < 0) {
      return null
    }
    const id = decodeURIComponent(tekst.slice(0, skille))
    if (typeof kropp.client_id === "string" && kropp.client_id !== id) {
      return null
    }
    return { client_id: id, hemmelighet: decodeURIComponent(tekst.slice(skille + 1)), metode: "client_secret_basic" }
  }
  if (typeof kropp.client_id !== "string") {
    return null
  }
  return typeof kropp.client_secret === "string"
    ? { client_id: kropp.client_id, hemmelighet: kropp.client_secret, metode: "client_secret_post" }
    : { client_id: kropp.client_id, hemmelighet: null, metode: "none" }
}

// Klienten og om den beviste hvem den er. En offentlig klient (none) har ingen hemmelighet å bevise.
export async function autentiserKlient(container: MedusaContainer, req: MedusaRequest, kropp: Record<string, unknown>) {
  const sendt = klientFraForesporsel(req, kropp)
  if (!sendt) {
    return null
  }
  const oauth: OauthService = container.resolve(OAUTH_MODULE)
  const [klient] = await oauth.listOauthKlients({ client_id: sendt.client_id }, { take: 1 })
  if (!klient) {
    return null
  }
  if (klient.auth_metode === "none") {
    return sendt.hemmelighet === null ? klient : null
  }
  return sendt.hemmelighet !== null && klient.secret_hash && likTekst(hashAv(sendt.hemmelighet), klient.secret_hash)
    ? klient
    : null
}

// TILGANGSTOKENET. Finnes, ikke gått ut, utstedt for MCP-tjenesten, og tilkoblingen er ikke trukket tilbake.
// Sist brukt skrives høyst én gang i minuttet, så hvert kall ikke blir en skriving.
const SIST_BRUKT = 60_000

export type Tokenkontekst = {
  bonde_id: string
  kunde_id: string
  tilkobling_id: string
  client_id: string
  tilganger: Tilgang[]
  expires: Date
  resource: string
}

export async function lesTilgangstoken(container: MedusaContainer, token: string): Promise<Tokenkontekst | null> {
  if (!OAUTH_TOKENFORM.test(token)) {
    return null
  }
  const oauth: OauthService = container.resolve(OAUTH_MODULE)
  const [rad] = await oauth.listOauthTokens({ hash: hashAv(token), type: "tilgang" }, { take: 1 })
  if (!rad || new Date(rad.expires).getTime() <= Date.now() || rad.resource !== mcpAdresse()) {
    return null
  }
  const [tilkobling] = await oauth.listOauthTilkoblings({ id: rad.tilkobling_id, tilbakekalt_at: null }, { take: 1 })
  const [klient] = tilkobling ? await oauth.listOauthKlients({ id: rad.klient_id }, { take: 1 }) : []
  if (!tilkobling || !klient) {
    return null
  }
  if (!tilkobling.sist_brukt_at || Date.now() - new Date(tilkobling.sist_brukt_at).getTime() > SIST_BRUKT) {
    await oauth.updateOauthTilkoblings({ id: tilkobling.id, sist_brukt_at: new Date() })
  }
  // Tilgangene er de tokenet fikk, men aldri flere enn tilkoblingen har nå, og bare de som finnes.
  const naa = tilkobling.tilganger as unknown as string[]
  const tilganger = (rad.tilganger as unknown as string[]).filter((t) => naa.includes(t)).filter(erTilgang)
  return {
    bonde_id: tilkobling.bonde_id,
    kunde_id: tilkobling.kunde_id,
    tilkobling_id: tilkobling.id,
    client_id: klient.client_id,
    tilganger,
    expires: new Date(rad.expires),
    resource: rad.resource,
  }
}

// Bonden bak en tilkobling: kunden som godkjente, hører fortsatt til den samme bonden, bonden er godkjent, og hun er
// på Premium. Går hun ned et nivå, slutter tilkoblingen å virke med en gang (prinsipp 5).
export async function bondenKanBrukeMcp(container: MedusaContainer, kunde_id: string, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "customer", fields: ["bonde.id", "bonde.status"], filters: { id: kunde_id } })
  const bonde = data[0]?.bonde
  if (bonde?.id !== bonde_id || bonde.status !== "godkjent") {
    return false
  }
  return harTilgang(await lesAbonnement(container, bonde_id), "mcp")
}

// For /bondeapi (bondeapiInn i src/lib/bondeapi.ts): et tilgangstoken virker der bare når kallet kommer fra
// MCP-tjenesten. Tokenet er utstedt for MCP-tjenesten, ikke for API-et, så det skal ikke kunne brukes som en nøkkel
// utenfor den (MCP: «token passthrough»). Bonden, nivået og grensene sjekkes videre i bondeapiInn.
export async function oauthKontekst(req: MedusaRequest, token: string) {
  if (!fraMcpTjenesten(req)) {
    return null
  }
  const kontekst = await lesTilgangstoken(req.scope, token)
  return kontekst
    ? {
        bonde_id: kontekst.bonde_id,
        tilkobling_id: kontekst.tilkobling_id,
        kunde_id: kontekst.kunde_id,
        tilganger: kontekst.tilganger,
      }
    : null
}

// Navnene på klientene bak tilkoblingene, til endringsloggen.
export async function lesTilkoblingsnavn(container: MedusaContainer, ider: string[]): Promise<Record<string, string>> {
  if (!ider.length) {
    return {}
  }
  const oauth: OauthService = container.resolve(OAUTH_MODULE)
  const rader = await oauth.listOauthTilkoblings({ id: ider }, { select: ["id", "klientnavn"] })
  return Object.fromEntries(rader.map((rad) => [rad.id, rad.klientnavn]))
}

// TILKOBLINGENE til bonden, slik /admin/ki viser dem: de som virker, nyeste først.
export async function lesTilkoblinger(container: MedusaContainer, bonde_id: string) {
  const oauth: OauthService = container.resolve(OAUTH_MODULE)
  const rader = await oauth.listOauthTilkoblings(
    { bonde_id, tilbakekalt_at: null },
    { order: { created_at: "DESC" }, take: 50 }
  )
  return rader.map((rad) => ({
    id: rad.id,
    klientnavn: rad.klientnavn,
    redirect_vert: rad.redirect_vert,
    tilganger: rad.tilganger as unknown as string[],
    opprettet: rad.created_at,
    sist_brukt: rad.sist_brukt_at,
  }))
}

// FORESPØRSELEN bonden ser på /admin/koble-til: hvem som spør, hvor svaret går, og hva den ber om. Null når den ikke
// finnes, er brukt eller er gått ut.
export async function lesForesporsel(container: MedusaContainer, id: string) {
  const oauth: OauthService = container.resolve(OAUTH_MODULE)
  const [foresporsel] = await oauth.listOauthForesporsels({ id, brukt_at: null }, { take: 1 })
  if (!foresporsel || new Date(foresporsel.expires).getTime() <= Date.now()) {
    return null
  }
  const [klient] = await oauth.listOauthKlients({ id: foresporsel.klient_id }, { take: 1 })
  if (!klient) {
    return null
  }
  const redirect = new URL(foresporsel.redirect_uri)
  return {
    id: foresporsel.id,
    klient: {
      navn: klient.navn,
      type: klient.type,
      // For et dokument (CIMD) er verten i client_id den som står bak navnet.
      vert: klient.type === "cimd" ? vertFor(klient.client_id) : null,
      klient_uri: klient.klient_uri,
    },
    redirect_vert: redirect.host,
    // Svaret går til et program på denne maskinen. Hvem som helst kan si at de er det, så det får en advarsel.
    lokal: erLoopback(redirect),
    tilganger: foresporsel.tilganger as unknown as string[],
    redirect_uri: foresporsel.redirect_uri,
    state: foresporsel.state,
  }
}

// Adressen klienten sendes tilbake til, med code eller error, state og iss (RFC 9207).
export function svaradresse(redirect_uri: string, verdier: Record<string, string | null | undefined>) {
  const url = new URL(redirect_uri)
  for (const [navn, verdi] of Object.entries({ ...verdier, iss: utsteder() })) {
    if (verdi !== null && verdi !== undefined) {
      url.searchParams.set(navn, verdi)
    }
  }
  return url.toString()
}

// Siden bonden ser når /oauth/authorize ikke kan sende henne tilbake til klienten (ukjent klient eller adresse).
const escape = (tekst: string) =>
  tekst.replace(/[&<>"']/g, (tegn) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[tegn]!)

export function feilside(res: MedusaResponse, beskrivelse: string) {
  res.setHeader("Cache-Control", "no-store")
  res.setHeader("Content-Type", "text/html; charset=utf-8")
  res
    .status(400)
    .send(
      `<!doctype html><html lang="nb"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Blomsterkollektivet</title>` +
        `<body style="font-family:system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1rem;line-height:1.5">` +
        `<h1>Tilkoblingen kunne ikke starte</h1><p>${escape(beskrivelse)}</p>` +
        `<p>Start tilkoblingen på nytt fra KI-tjenesten. Spør oss om det fortsatt ikke virker.</p>` +
        `<p><a href="${escape(butikkadresse())}/admin/ki">Til Koble til KI</a></p></body></html>`
    )
}

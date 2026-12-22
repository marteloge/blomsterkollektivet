import { createHash, randomBytes, timingSafeEqual } from "node:crypto"
import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { BONDEAPI_MODULE } from "../modules/bondeapi"
import type { Tilgang } from "../modules/bondeapi/models/felles"
import type BondeapiService from "../modules/bondeapi/service"
import { osloDato } from "./folging"
import { avsender, lagGrenseMedVentetid } from "./grense"
import { harTilgang, lesAbonnement } from "./niva"
// Koble til KI: tilgangstokenene fra MCP-tjenesten (src/lib/oauth.ts)
import { lesTilkoblingsnavn, OAUTH_TOKENFORM, oauthKontekst } from "./oauth"
import { feil, type Nokkel, oversettFeil, type Sprak, sprakFra, tekst, type Verdier } from "./tekster"

// API-ET FOR BØNDENE (/bondeapi/v1, docs/api-og-mcp.md). Nøklene, kontrollen av hvert kall, grensene,
// Idempotency-Key, feilene og sidene i lister. Rutene ligger i src/api/bondeapi/v1, og middlewaren settes på i
// src/api/middlewares.ts.

// NØKKELEN: «bk_live_» og 32 tilfeldige tegn (24 byte). Prefikset er starten, og finner raden. Bare SHA-256 av hele
// nøkkelen lagres. En nøkkel med så mye tilfeldighet trenger ingen langsom hash.
const START = "bk_live_"
const NOKKELFORM = /^bk_live_[A-Za-z0-9_-]{32}$/

export const hashAv = (verdi: string) => createHash("sha256").update(verdi).digest("hex")

export function lagNokkel() {
  const nokkel = `${START}${randomBytes(24).toString("base64url")}`
  return { nokkel, prefiks: nokkel.slice(0, START.length + 8), hash: hashAv(nokkel) }
}

// Det kallet vet om nøkkelen og bonden. Satt av bondeapiInn, lest av rutene med krev().
// kilde: «api» med en nøkkel, «mcp» med en tilkobling fra MCP-tjenesten (nokkel_id er da tilkoblingen).
export type Apikontekst = {
  bonde_id: string
  nokkel_id: string
  kilde: "api" | "mcp"
  tilganger: Tilgang[]
  sprak: Sprak
}
type Apiforesporsel = MedusaRequest & { bondeapi?: Apikontekst }

// SPRÅKET på feilmeldingene: det kallet ber om (x-medusa-locale eller Accept-Language), ellers språket bonden har
// valgt. Et regneark eller en KI sender ofte ingen av delene, og da er bondens eget språk det riktige.
function hodesprak(req: MedusaRequest): Sprak | null {
  const kode = (req.get("x-medusa-locale") ?? req.get("accept-language")?.split(",")[0])?.trim().toLowerCase()
  const sprak = kode?.split(/[-_;]/)[0]
  if (sprak === "no" || sprak === "nn") {
    return "nb"
  }
  return sprak && sprakFra(sprak) === sprak ? (sprak as Sprak) : null
}

const sprakFor = (req: MedusaRequest) => (req as Apiforesporsel).bondeapi?.sprak ?? hodesprak(req) ?? "nb"

// FEILENE har formen { feil: { kode, melding } }. kode er fast og kan leses av et program. melding er for mennesker.
export function svarFeil(
  req: MedusaRequest,
  res: MedusaResponse,
  status: number,
  kode: string,
  nokkel: Nokkel,
  verdier?: Verdier
) {
  res.status(status).json({ feil: { kode, melding: tekst(sprakFor(req), nokkel, verdier) } })
}

// Typene på feilene fra arbeidsflytene (MedusaError) og statusen de gir. Det samme som Medusa gir, bortsett fra
// not_allowed, som her er 403: det er en regel som stopper kallet (nivået, et tak), ikke en feil i innholdet.
const STATUS: Record<string, number> = {
  [MedusaError.Types.INVALID_DATA]: 400,
  [MedusaError.Types.INVALID_ARGUMENT]: 400,
  [MedusaError.Types.NOT_FOUND]: 404,
  [MedusaError.Types.NOT_ALLOWED]: 403,
  [MedusaError.Types.UNAUTHORIZED]: 401,
  [MedusaError.Types.FORBIDDEN]: 403,
  [MedusaError.Types.CONFLICT]: 409,
  [MedusaError.Types.DUPLICATE_ERROR]: 422,
  mangler_tilgang: 403,
}

// Adressen uten spørringen. req.path er relativ til der middlewaren er montert, så originalUrl brukes.
const sti = (req: MedusaRequest) => (req.originalUrl ?? req.url).split("?")[0]

export const erBondeapi = (req: MedusaRequest) => sti(req).startsWith("/bondeapi/")

// Feilhåndteringen for /bondeapi (brukt av errorHandler i src/api/middlewares.ts). Det som ikke er en kjent feil,
// logges og blir en generell melding, så ingenting fra innsiden lekker ut.
export function bondeapiFeil(err: unknown, req: MedusaRequest, res: MedusaResponse) {
  const f = (err ?? {}) as { type?: string; message?: string; status?: number; statusCode?: number }
  if (f.type === "entity.parse.failed") {
    return svarFeil(req, res, 400, "ugyldig_json", "feil.bondeapi.ugyldigJson")
  }
  const status = f.type ? STATUS[f.type] : undefined
  if (!status) {
    req.scope.resolve(ContainerRegistrationKeys.LOGGER).error(err as Error)
    return svarFeil(req, res, 500, "intern", "feil.bondeapi.intern")
  }
  // oversettFeil skriver meldingen på feilen om, slik Medusas egen feilhåndtering også får den.
  oversettFeil(f, sprakFor(req))
  res.status(status).json({ feil: { kode: f.type, melding: f.message } })
}

// GRENSENE. 60 kall i minuttet per nøkkel. Feil nøkkel teller per avsender, så ingen kan prøve seg fram.
// Tellerne ligger i minnet til prosessen (se src/lib/grense.ts). I drift med flere prosesser må de i Redis.
export const KALL_I_MINUTTET = 60
const perNokkel = lagGrenseMedVentetid(KALL_I_MINUTTET, 60_000)
const feilForsok = lagGrenseMedVentetid(30, 60_000)

// Sist brukt skrives høyst én gang i minuttet per nøkkel, så hvert kall ikke blir en skriving.
const SIST_BRUKT = 60_000

// En hash med riktig lengde å sammenligne med når prefikset ikke finnes, så svaret tar like lang tid.
const TOM_HASH = hashAv("")

function likHash(a: string, b: string) {
  const x = Buffer.from(a, "hex")
  const y = Buffer.from(b, "hex")
  return x.length === y.length && timingSafeEqual(x, y)
}

function forMange(req: MedusaRequest, res: MedusaResponse, vent: number, nokkel: Nokkel, verdier: Verdier = {}) {
  const sekunder = Math.ceil(vent / 1000)
  res.setHeader("Retry-After", String(sekunder))
  svarFeil(req, res, 429, "for_mange", nokkel, { ...verdier, sekunder })
}

// MIDDLEWAREN for alt under /bondeapi/v1, bortsett fra beskrivelsen (openapi.json). Slår opp nøkkelen, setter bonden,
// krever Premium på hvert kall (går hun ned et nivå, slutter nøklene å virke med en gang), teller kallene, og tar
// Idempotency-Key på POST. Tilgangen til hver rute sjekkes i ruten med krev().
export async function bondeapiInn(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  if (sti(req) === `/bondeapi/v1/openapi.json`) {
    return next()
  }
  const api: BondeapiService = req.scope.resolve(BONDEAPI_MODULE)
  const sendt = req.get("authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1] ?? ""
  const [rad] = NOKKELFORM.test(sendt)
    ? await api.listApiNokkels({ prefiks: sendt.slice(0, START.length + 8) }, { take: 1 })
    : []
  const riktig = likHash(hashAv(sendt), rad?.hash ?? TOM_HASH) && !!rad && !rad.tilbakekalt_at
  // KOBLE TIL KI (src/lib/oauth.ts): et tilgangstoken fra OAuth virker her bare når kallet kommer fra
  // MCP-tjenesten. Det går den samme veien videre som en nøkkel: godkjent bonde, Premium, grensen og
  // Idempotency-Key, med kilde «mcp» og tilkoblingen som nokkel_id.
  const tilkobling = OAUTH_TOKENFORM.test(sendt) ? await oauthKontekst(req, sendt) : null
  const hvem = tilkobling
    ? {
        id: tilkobling.tilkobling_id,
        bonde_id: tilkobling.bonde_id,
        kunde_id: tilkobling.kunde_id,
        tilganger: tilkobling.tilganger,
        kilde: "mcp" as const,
      }
    : riktig
      ? {
          id: rad.id,
          bonde_id: rad.bonde_id,
          kunde_id: rad.opprettet_av,
          tilganger: rad.tilganger as unknown as Tilgang[],
          kilde: "api" as const,
        }
      : null
  // Nøkkelen er bare gyldig så lenge den som lagde den, fortsatt hører til en godkjent bonde.
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = hvem
    ? await query.graph({
        entity: "customer",
        fields: ["bonde.id", "bonde.status", "bonde.sprak"],
        filters: { id: hvem.kunde_id },
      })
    : { data: [] }
  const bonde = data[0]?.bonde
  if (!hvem || bonde?.id !== hvem.bonde_id || bonde.status !== "godkjent") {
    const vent = feilForsok(avsender(req))
    if (vent) {
      return forMange(req, res, vent, "feil.bondeapi.forMangeForsok")
    }
    res.setHeader("WWW-Authenticate", 'Bearer realm="bondeapi"')
    return svarFeil(req, res, 401, "ugyldig_nokkel", "feil.bondeapi.ugyldigNokkel")
  }
  const kontekst: Apikontekst = {
    bonde_id: hvem.bonde_id,
    nokkel_id: hvem.id,
    kilde: hvem.kilde,
    tilganger: hvem.tilganger,
    sprak: hodesprak(req) ?? sprakFra(bonde.sprak),
  }
  ;(req as Apiforesporsel).bondeapi = kontekst

  const vent = perNokkel(hvem.id)
  if (vent) {
    return forMange(req, res, vent, "feil.bondeapi.forMange", { antall: KALL_I_MINUTTET })
  }
  if (!harTilgang(await lesAbonnement(req.scope, hvem.bonde_id), hvem.kilde)) {
    return svarFeil(req, res, 403, "krever_premium", "feil.bondeapi.kreverPremium")
  }
  // Sist brukt for en tilkobling skrives av oauthKontekst.
  if (hvem.kilde === "api" && (!rad.sist_brukt_at || Date.now() - new Date(rad.sist_brukt_at).getTime() > SIST_BRUKT)) {
    await api.updateApiNokkels({ id: rad.id, sist_brukt_at: new Date() })
  }
  if (req.method === "POST" && req.get("idempotency-key") !== undefined) {
    return idempotens(req, res, next, api, hvem.id)
  }
  next()
}

// IDEMPOTENCY-KEY. Det første kallet kjøres, og svaret tas vare på i et døgn. Samme key med samme innhold gir det
// samme svaret igjen (med Idempotent-Replayed: true), uten at noe lages på nytt. Feiler kallet, glemmes key, så det
// kan prøves igjen.
async function idempotens(
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction,
  api: BondeapiService,
  nokkel_id: string
) {
  const key = req.get("idempotency-key") ?? ""
  if (!/^[\x21-\x7e]{1,255}$/.test(key)) {
    return svarFeil(req, res, 400, "ugyldig_idempotency_key", "feil.bondeapi.idempotensUgyldig")
  }
  const innhold = hashAv(`${req.method} ${sti(req)} ${JSON.stringify(req.body ?? null)}`)
  const { ny, rad } = await api.taIdempotens(nokkel_id, key, innhold)
  if (!ny) {
    if (rad.foresporsel_hash !== innhold) {
      return svarFeil(req, res, 422, "idempotency_key_brukt", "feil.bondeapi.idempotensUlik")
    }
    if (rad.status === null) {
      return svarFeil(req, res, 409, "idempotency_key_pagar", "feil.bondeapi.idempotensPagar")
    }
    res.setHeader("Idempotent-Replayed", "true")
    return res.status(rad.status).json(rad.response)
  }
  // Svaret lagres før det sendes, så et kall rett etter alltid finner det.
  const send = res.json.bind(res)
  res.json = (body: unknown) => {
    const lagre =
      res.statusCode < 400
        ? api.updateIdempotens({ id: rad.id, status: res.statusCode, response: body as Record<string, unknown> })
        : api.deleteIdempotens(rad.id)
    lagre
      .catch((err: unknown) => req.scope.resolve(ContainerRegistrationKeys.LOGGER).error(err as Error))
      .finally(() => send(body))
    return res
  }
  next()
}

// Krever tilgangen for ruten og gir bonden og nøkkelen. Kastes som 403 med tilgangen som mangler. null: ruten
// krever bare en gyldig nøkkel.
export function krev(req: MedusaRequest, tilgang: Tilgang | null): Apikontekst {
  const kontekst = (req as Apiforesporsel).bondeapi
  if (!kontekst) {
    throw feil(MedusaError.Types.UNAUTHORIZED, "feil.bondeapi.ugyldigNokkel")
  }
  if (tilgang && !kontekst.tilganger.includes(tilgang)) {
    throw feil("mangler_tilgang", "feil.bondeapi.manglerTilgang", { tilgang })
  }
  return kontekst
}

// Tilgangen som middleware, så den sjekkes før innholdet. Uten tilgangen skal svaret være 403, ikke en feil i
// innholdet (src/lib/bondeapi-beskrivelse.ts setter den foran kontrollen av innholdet).
export const tilgangsvakt = (tilgang: Tilgang) => (req: MedusaRequest, _res: MedusaResponse, next: MedusaNextFunction) => {
  try {
    krev(req, tilgang)
    next()
  } catch (err) {
    next(err)
  }
}

// Alle nøkler gir loggen, men bare for det nøkkelen kan lese. Hva hver type i loggen krever:
export const LESETILGANG: Record<string, Tilgang | null> = {
  side: "side:les",
  hendelse: "hendelser:les",
  droppsoknad: "dropp:les",
  api_nokkel: null,
  // Koble til KI: tilkoblingene bonden har godkjent og trukket tilbake (src/lib/oauth.ts).
  tilkobling: null,
  // Lesingen av bestillingene og hva som er merket pakket og sendt (src/workflows/ordre).
  ordre: "ordre:les",
  // Svarene på vurderingene (src/workflows/vurdering/svar.ts).
  vurdering: "vurderinger:les",
}

// SIDER I LISTER: ?limit= (1 til 100, 25 om ingenting står) og ?etter=<id> fra «neste» i svaret før.
export function grense(req: MedusaRequest) {
  const verdi = req.query.limit
  if (verdi === undefined) {
    return 25
  }
  const tall = Number(verdi)
  if (!Number.isInteger(tall) || tall < 1 || tall > 100) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.bondeapi.limit")
  }
  return tall
}

export function blaI<T>(req: MedusaRequest, liste: T[], id: (rad: T) => string) {
  const limit = grense(req)
  const etter = typeof req.query.etter === "string" ? req.query.etter : undefined
  let start = 0
  if (etter) {
    const plass = liste.findIndex((rad) => id(rad) === etter)
    if (plass < 0) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.bondeapi.ukjentEtter", { etter })
    }
    start = plass + 1
  }
  const data = liste.slice(start, start + limit)
  return { data, neste: start + limit < liste.length && data.length ? id(data[data.length - 1]) : null }
}

// ENDRINGSLOGGEN, nyeste først, med navnet på nøkkelen. typer: bare disse (det nøkkelen kan lese), alle uten.
export async function lesLogg(
  container: MedusaContainer,
  bonde_id: string,
  { etter, limit, typer }: { etter?: string; limit: number; typer?: string[] }
) {
  const api: BondeapiService = container.resolve(BONDEAPI_MODULE)
  const filter: Record<string, unknown> = { bonde_id, ...(typer ? { mal_type: typer } : {}) }
  if (etter) {
    const [forrige] = await api.listEndringsloggs({ id: etter, bonde_id }, { take: 1 })
    if (!forrige) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.bondeapi.ukjentEtter", { etter })
    }
    // To rader fra samme millisekund kan falle mellom to sider. Det er godt nok for en logg som leses av mennesker.
    filter.created_at = { $lt: forrige.created_at }
  }
  const rader = await api.listEndringsloggs(filter, { take: limit + 1, order: { created_at: "DESC" } })
  const side = rader.slice(0, limit)
  const nokler = [...new Set(side.flatMap((r) => (r.nokkel_id ? [r.nokkel_id] : [])))]
  const navn = new Map(
    (nokler.length ? await api.listApiNokkels({ id: nokler }, { select: ["id", "navn", "prefiks"] }) : []).map((n) => [
      n.id,
      { navn: n.navn, prefiks: n.prefiks },
    ])
  )
  // Koble til KI: for en tilkobling er navnet klienten (Claude, ChatGPT), og det finnes ikke noe prefiks.
  for (const [id, klientnavn] of Object.entries(await lesTilkoblingsnavn(container, nokler.filter((n) => !navn.has(n))))) {
    navn.set(id, { navn: klientnavn, prefiks: "" })
  }
  return {
    logg: side.map((r) => ({
      id: r.id,
      tid: r.created_at,
      kilde: r.kilde,
      nokkel: r.nokkel_id ? { id: r.nokkel_id, ...(navn.get(r.nokkel_id) ?? { navn: null, prefiks: null }) } : null,
      handling: r.handling,
      mal_type: r.mal_type,
      mal_id: r.mal_id,
      for: r.for,
      etter: r.etter,
    })),
    neste: rader.length > limit ? side[side.length - 1].id : null,
  }
}

// Hendelsene som venter på at bonden bekrefter e-posten til følgerne, med tittel og dato. epost_sendes: hendelsen er
// fram i tid, så bekreftelsen sender e-posten.
export async function lesVentende(container: MedusaContainer, bonde_id: string) {
  const api: BondeapiService = container.resolve(BONDEAPI_MODULE)
  const venter = await api.listVenterBekreftelses({ bonde_id, bekreftet_at: null })
  if (!venter.length) {
    return []
  }
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const hendelser = await bonder.listHendelses({ id: venter.map((v) => v.hendelse_id), bonde_id })
  const idag = osloDato()
  return hendelser
    .map((h) => ({ hendelse_id: h.id, tittel: h.tittel, dato: h.dato, fra: h.fra, epost_sendes: h.dato >= idag }))
    .sort((a, b) => a.dato.localeCompare(b.dato))
}

// Nøklene til bonden, nyeste først, slik Bakrommet viser dem. Hashen er aldri med.
export async function lesNokler(container: MedusaContainer, bonde_id: string) {
  const api: BondeapiService = container.resolve(BONDEAPI_MODULE)
  const rader = await api.listApiNokkels({ bonde_id }, { order: { created_at: "DESC" } })
  return rader.map((r) => ({
    id: r.id,
    navn: r.navn,
    prefiks: r.prefiks,
    tilganger: r.tilganger as unknown as Tilgang[],
    sist_brukt_at: r.sist_brukt_at,
    created_at: r.created_at,
    tilbakekalt_at: r.tilbakekalt_at,
  }))
}

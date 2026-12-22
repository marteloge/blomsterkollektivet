import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { bondenKanBrukeMcp, erTilgang, LEVETID, oauthFeil, pkceStemmer } from "../../lib/oauth"
import { OAUTH_MODULE } from "../../modules/oauth"
import type OauthService from "../../modules/oauth/service"
import { loggEndringStep } from "../bondeapi/logg"

// TOKENENE fra /oauth/token: en kode byttes i tokens, og et fornyingstoken i nye. Hashene lages i ruten, så
// tokenene aldri ligger i en arbeidsflyt. Feilene har OAuth-koden som type (src/lib/oauth.ts, oauthKodeFra).

type Grunnlag = { tilkobling_id: string; klient_id: string; familie: string; resource: string; tilganger: string[] }

const UGYLDIG = "Koden eller tokenet er ugyldig, brukt eller gått ut. Koble til på nytt."

// Trekker tilbake alle tokenene fra samme kode. Brukes når en kode eller et fornyingstoken kommer igjen.
async function trekkFamilie(oauth: OauthService, familie: string) {
  await oauth.deleteOauthTokens({ familie })
}

type KodeInn = {
  kode_hash: string
  klient_id: string
  redirect_uri: string | null
  code_verifier: string
  resource: string | null
}

const taOauthKodeStep = createStep("ta-oauth-kode", async (inn: KodeInn, { container }) => {
  const oauth: OauthService = container.resolve(OAUTH_MODULE)
  const svar = await oauth.taKode(inn.kode_hash)
  if ("gjenbrukt" in svar) {
    // En kode som brukes to ganger, er trolig stjålet. Det den ga, trekkes tilbake (OAuth 2.1, 4.1.3).
    await trekkFamilie(oauth, svar.gjenbrukt)
    throw oauthFeil("invalid_grant", UGYLDIG)
  }
  if ("ukjent" in svar) {
    throw oauthFeil("invalid_grant", UGYLDIG)
  }
  const kode = svar.tatt
  if (kode.klient_id !== inn.klient_id || new Date(kode.expires).getTime() <= Date.now()) {
    throw oauthFeil("invalid_grant", UGYLDIG)
  }
  if (inn.redirect_uri !== null && inn.redirect_uri !== kode.redirect_uri) {
    throw oauthFeil("invalid_grant", "redirect_uri er ikke den samme som da koden ble laget.")
  }
  if (!pkceStemmer(inn.code_verifier, kode.code_challenge)) {
    throw oauthFeil("invalid_grant", "code_verifier stemmer ikke med code_challenge (PKCE S256).")
  }
  if (inn.resource !== null && inn.resource !== kode.resource) {
    throw oauthFeil("invalid_target", "resource er ikke den samme som da koden ble laget.")
  }
  const grunnlag: Grunnlag = {
    tilkobling_id: kode.tilkobling_id,
    klient_id: kode.klient_id,
    familie: kode.id,
    resource: kode.resource,
    tilganger: kode.tilganger,
  }
  return new StepResponse(grunnlag)
})

type FornyingInn = {
  fornying_hash: string
  klient_id: string
  scope: string[] | null
  resource: string | null
}

const taOauthFornyingStep = createStep("ta-oauth-fornying", async (inn: FornyingInn, { container }) => {
  const oauth: OauthService = container.resolve(OAUTH_MODULE)
  const svar = await oauth.taFornying(inn.fornying_hash)
  if ("gjenbrukt" in svar) {
    // Et fornyingstoken som alt er byttet ut, er trolig stjålet. Hele familien trekkes tilbake, så både den som
    // stjal og klienten må gjennom godkjenningen igjen (OAuth 2.1, 4.3.1).
    await trekkFamilie(oauth, svar.gjenbrukt)
    throw oauthFeil("invalid_grant", UGYLDIG)
  }
  if ("ukjent" in svar) {
    throw oauthFeil("invalid_grant", UGYLDIG)
  }
  const token = svar.tatt
  if (token.klient_id !== inn.klient_id || new Date(token.expires).getTime() <= Date.now()) {
    throw oauthFeil("invalid_grant", UGYLDIG)
  }
  if (inn.resource !== null && inn.resource !== token.resource) {
    throw oauthFeil("invalid_target", "resource er ikke den samme som da tilkoblingen ble godkjent.")
  }
  // En fornying kan be om færre tilganger, aldri flere.
  if (inn.scope && inn.scope.some((t) => !token.tilganger.includes(t))) {
    throw oauthFeil("invalid_scope", "Fornyingen kan ikke gi flere tilganger enn bonden godkjente.")
  }
  const grunnlag: Grunnlag = {
    tilkobling_id: token.tilkobling_id,
    klient_id: token.klient_id,
    familie: token.familie,
    resource: token.resource,
    tilganger: inn.scope ?? token.tilganger,
  }
  return new StepResponse(grunnlag)
})

// Tilkoblingen virker fortsatt: ikke trukket tilbake, og bonden er godkjent og på Premium. Tilgangene blir aldri
// flere enn tilkoblingen har nå.
const sjekkOauthTilkoblingStep = createStep(
  "sjekk-oauth-tilkobling",
  async (grunnlag: Grunnlag, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    const [tilkobling] = await oauth.listOauthTilkoblings(
      { id: grunnlag.tilkobling_id, tilbakekalt_at: null },
      { take: 1 }
    )
    if (!tilkobling || !(await bondenKanBrukeMcp(container, tilkobling.kunde_id, tilkobling.bonde_id))) {
      throw oauthFeil(
        "invalid_grant",
        "Tilkoblingen er trukket tilbake, eller kontoen har ikke lenger Premium. Koble til på nytt."
      )
    }
    const naa = tilkobling.tilganger as unknown as string[]
    const tilganger = grunnlag.tilganger.filter((t) => naa.includes(t) && erTilgang(t))
    if (!tilganger.length) {
      throw oauthFeil("invalid_scope", "Tilkoblingen har ingen av tilgangene det ble bedt om.")
    }
    return new StepResponse({ ...grunnlag, tilganger })
  }
)

type LagInn = Grunnlag & { tilgang_hash: string; fornying_hash: string }

const lagOauthTokenStep = createStep(
  "lag-oauth-token",
  async (inn: LagInn, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    const felles = {
      tilkobling_id: inn.tilkobling_id,
      klient_id: inn.klient_id,
      familie: inn.familie,
      resource: inn.resource,
      tilganger: inn.tilganger as never,
    }
    const nye = await oauth.createOauthTokens([
      { ...felles, hash: inn.tilgang_hash, type: "tilgang", expires: new Date(Date.now() + LEVETID.tilgang) },
      { ...felles, hash: inn.fornying_hash, type: "fornying", expires: new Date(Date.now() + LEVETID.fornying) },
    ])
    return new StepResponse(
      { tilganger: inn.tilganger, expires_in: Math.floor(LEVETID.tilgang / 1000) },
      nye.map((t) => t.id)
    )
  },
  async (ider, { container }) => {
    if (ider?.length) {
      await (container.resolve(OAUTH_MODULE) as OauthService).deleteOauthTokens(ider)
    }
  }
)

type Hasher = { tilgang_hash: string; ny_fornying_hash: string }

export const veksleOauthKodeWorkflow = createWorkflow("veksle-oauth-kode", function (inn: KodeInn & Hasher) {
  const grunnlag = taOauthKodeStep(inn)
  const gyldig = sjekkOauthTilkoblingStep(grunnlag)
  const svar = lagOauthTokenStep(
    transform({ inn, gyldig }, ({ inn, gyldig }) => ({
      ...gyldig,
      tilgang_hash: inn.tilgang_hash,
      fornying_hash: inn.ny_fornying_hash,
    }))
  )
  return new WorkflowResponse(svar)
})

export const fornyOauthTokenWorkflow = createWorkflow("forny-oauth-token", function (inn: FornyingInn & Hasher) {
  const grunnlag = taOauthFornyingStep(inn)
  const gyldig = sjekkOauthTilkoblingStep(grunnlag)
  const svar = lagOauthTokenStep(
    transform({ inn, gyldig }, ({ inn, gyldig }) => ({
      ...gyldig,
      tilgang_hash: inn.tilgang_hash,
      fornying_hash: inn.ny_fornying_hash,
    }))
  )
  return new WorkflowResponse(svar)
})

// TILBAKEKALL fra klienten (RFC 7009, POST /oauth/revoke). Tokenet og alle fra samme kode trekkes tilbake. Har
// tilkoblingen ingen fornyingstokens igjen etterpå, har klienten koblet seg fra, og tilkoblingen er trukket tilbake.
// Et ukjent token, eller et fra en annen klient, er ingen feil (RFC 7009, 2.2).
type TilbakekallInn = { hash: string; klient_id: string }

const tilbakekallOauthTokenStep = createStep("tilbakekall-oauth-token", async (inn: TilbakekallInn, { container }) => {
  const oauth: OauthService = container.resolve(OAUTH_MODULE)
  const [token] = await oauth.listOauthTokens({ hash: inn.hash }, { take: 1 })
  if (!token || token.klient_id !== inn.klient_id) {
    return new StepResponse({ frakoblet: null as null | { tilkobling_id: string; bonde_id: string } })
  }
  await trekkFamilie(oauth, token.familie)
  const igjen = await oauth.listOauthTokens(
    { tilkobling_id: token.tilkobling_id, type: "fornying", brukt_at: null, expires: { $gt: new Date() } },
    { take: 1 }
  )
  const [tilkobling] = await oauth.listOauthTilkoblings({ id: token.tilkobling_id, tilbakekalt_at: null }, { take: 1 })
  if (igjen.length || !tilkobling) {
    return new StepResponse({ frakoblet: null as null | { tilkobling_id: string; bonde_id: string } })
  }
  await oauth.updateOauthTilkoblings({ id: tilkobling.id, tilbakekalt_at: new Date() })
  return new StepResponse({ frakoblet: { tilkobling_id: tilkobling.id, bonde_id: tilkobling.bonde_id } })
})

export const tilbakekallOauthTokenWorkflow = createWorkflow("tilbakekall-oauth-token", function (inn: TilbakekallInn) {
  const svar = tilbakekallOauthTokenStep(inn)
  when("frakoblet-tilkobling", { svar }, ({ svar }) => !!svar.frakoblet).then(() => {
    loggEndringStep(
      transform({ svar }, ({ svar }) => ({
        bonde_id: svar.frakoblet!.bonde_id,
        kilde: "mcp" as const,
        nokkel_id: svar.frakoblet!.tilkobling_id,
        handling: "trekk_tilbake",
        mal_type: "tilkobling",
        mal_id: svar.frakoblet!.tilkobling_id,
      }))
    )
  })
  return new WorkflowResponse(svar)
})

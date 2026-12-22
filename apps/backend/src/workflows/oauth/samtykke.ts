import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { z } from "@medusajs/framework/zod"
import { harTilgang, lesAbonnement } from "../../lib/niva"
import { erTilgang, LEVETID, vertFor } from "../../lib/oauth"
import { feil } from "../../lib/tekster"
import { OAUTH_MODULE } from "../../modules/oauth"
import type OauthService from "../../modules/oauth/service"
import { loggEndringStep } from "../bondeapi/logg"

// FORESPØRSELEN FRA /oauth/authorize og svaret bonden gir på /admin/koble-til i butikken.

type NyForesporsel = {
  klient_id: string
  redirect_uri: string
  state: string | null
  code_challenge: string
  resource: string
  tilganger: string[]
}

const nyOauthForesporselStep = createStep(
  "ny-oauth-foresporsel",
  async (inn: NyForesporsel, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    const ny = await oauth.createOauthForesporsels({
      ...inn,
      tilganger: inn.tilganger as never,
      expires: new Date(Date.now() + LEVETID.foresporsel),
    })
    return new StepResponse(ny.id, ny.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(OAUTH_MODULE) as OauthService).deleteOauthForesporsels(id)
    }
  }
)

export const nyOauthForesporselWorkflow = createWorkflow("ny-oauth-foresporsel", function (inn: NyForesporsel) {
  return new WorkflowResponse(nyOauthForesporselStep(inn))
})

// SVARET fra bonden. tilganger er det hun krysset av for, og må være blant det klienten ba om.
export const samtykkeSkjema = z.object({
  foresporsel: z.string().min(1).max(100),
  svar: z.enum(["godkjenn", "avvis"]),
  tilganger: z.array(z.string().max(50)).max(30).default([]),
})
export type Samtykke = z.output<typeof samtykkeSkjema>

type Tatt = {
  klient_id: string
  klientnavn: string
  redirect_uri: string
  state: string | null
  code_challenge: string
  resource: string
  tilganger: string[]
}

// Leser forespørselen og klienten, sjekker valget, og tar forespørselen så den ikke kan brukes igjen. Feiler noe
// senere i arbeidsflyten, kan hun prøve igjen.
const taOauthForesporselStep = createStep(
  "ta-oauth-foresporsel",
  async ({ id, valgt }: { id: string; valgt: string[] | null }, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    const [foresporsel] = await oauth.listOauthForesporsels({ id, brukt_at: null }, { take: 1 })
    const [klient] = foresporsel ? await oauth.listOauthKlients({ id: foresporsel.klient_id }, { take: 1 }) : []
    if (!foresporsel || !klient) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.oauth.fantIkkeForesporsel")
    }
    const bedt = foresporsel.tilganger as unknown as string[]
    const tilganger = valgt === null ? [] : bedt.filter((t) => valgt.includes(t) && erTilgang(t))
    if (valgt !== null && !tilganger.length) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.oauth.velgTilganger")
    }
    if (!(await oauth.taForesporsel(id))) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.oauth.fantIkkeForesporsel")
    }
    const tatt: Tatt = {
      klient_id: klient.id,
      klientnavn: klient.navn,
      redirect_uri: foresporsel.redirect_uri,
      state: foresporsel.state,
      code_challenge: foresporsel.code_challenge,
      resource: foresporsel.resource,
      tilganger,
    }
    return new StepResponse(tatt, id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(OAUTH_MODULE) as OauthService).updateOauthForesporsels({ id, brukt_at: null })
    }
  }
)

const oauthKreverPremiumStep = createStep("oauth-krever-premium", async ({ bonde_id }: { bonde_id: string }, { container }) => {
  if (!harTilgang(await lesAbonnement(container, bonde_id), "mcp")) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.oauth.kreverPremium")
  }
  return new StepResponse(true)
})

type TilkoblingInn = { bonde_id: string; kunde_id: string; tatt: Tatt }
type ForrigeTilkobling = { id: string; kunde_id: string; klientnavn: string; redirect_vert: string; tilganger: unknown }
type AngreTilkobling = { forrige?: ForrigeTilkobling; laget?: string }
type Tilkoblingssvar = { id: string; ny: boolean }

// Én tilkobling per klient og bonde. Godkjenner hun samme klient igjen, får den tilgangene hun valgte nå.
const lagreOauthTilkoblingStep = createStep(
  "lagre-oauth-tilkobling",
  async ({ bonde_id, kunde_id, tatt }: TilkoblingInn, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    const felt = {
      kunde_id,
      klientnavn: tatt.klientnavn,
      redirect_vert: vertFor(tatt.redirect_uri),
      tilganger: tatt.tilganger as never,
    }
    const [finnes] = await oauth.listOauthTilkoblings(
      { bonde_id, klient_id: tatt.klient_id, tilbakekalt_at: null },
      { take: 1 }
    )
    if (finnes) {
      const forrige: ForrigeTilkobling = {
        id: finnes.id,
        kunde_id: finnes.kunde_id,
        klientnavn: finnes.klientnavn,
        redirect_vert: finnes.redirect_vert,
        tilganger: finnes.tilganger,
      }
      await oauth.updateOauthTilkoblings({ id: finnes.id, ...felt })
      return new StepResponse<Tilkoblingssvar, AngreTilkobling>({ id: finnes.id, ny: false }, { forrige })
    }
    const ny = await oauth.createOauthTilkoblings({ ...felt, bonde_id, klient_id: tatt.klient_id })
    return new StepResponse<Tilkoblingssvar, AngreTilkobling>({ id: ny.id, ny: true }, { laget: ny.id })
  },
  async (angre, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    if (angre?.laget) {
      await oauth.deleteOauthTilkoblings(angre.laget)
    } else if (angre?.forrige) {
      await oauth.updateOauthTilkoblings({ ...angre.forrige, tilganger: angre.forrige.tilganger as never })
    }
  }
)

const lagOauthKodeStep = createStep(
  "lag-oauth-kode",
  async ({ hash, tilkobling_id, tatt }: { hash: string; tilkobling_id: string; tatt: Tatt }, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    const ny = await oauth.createOauthKodes({
      hash,
      tilkobling_id,
      klient_id: tatt.klient_id,
      redirect_uri: tatt.redirect_uri,
      code_challenge: tatt.code_challenge,
      resource: tatt.resource,
      tilganger: tatt.tilganger as never,
      expires: new Date(Date.now() + LEVETID.kode),
    })
    return new StepResponse(ny.id, ny.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(OAUTH_MODULE) as OauthService).deleteOauthKodes(id)
    }
  }
)

type GodkjennInn = { foresporsel: string; bonde_id: string; kunde_id: string; tilganger: string[]; kode_hash: string }

export const godkjennOauthForesporselWorkflow = createWorkflow("godkjenn-oauth-foresporsel", function (inn: GodkjennInn) {
  oauthKreverPremiumStep(transform({ inn }, ({ inn }) => ({ bonde_id: inn.bonde_id })))
  const tatt = taOauthForesporselStep(transform({ inn }, ({ inn }) => ({ id: inn.foresporsel, valgt: inn.tilganger })))
  const tilkobling = lagreOauthTilkoblingStep(
    transform({ inn, tatt }, ({ inn, tatt }) => ({ bonde_id: inn.bonde_id, kunde_id: inn.kunde_id, tatt }))
  )
  lagOauthKodeStep(transform({ inn, tatt, tilkobling }, ({ inn, tatt, tilkobling }) => ({
    hash: inn.kode_hash,
    tilkobling_id: tilkobling.id,
    tatt,
  })))
  loggEndringStep(
    transform({ inn, tatt, tilkobling }, ({ inn, tatt, tilkobling }) => ({
      bonde_id: inn.bonde_id,
      kilde: "bakrommet" as const,
      nokkel_id: tilkobling.id,
      handling: "koble_til",
      mal_type: "tilkobling",
      mal_id: tilkobling.id,
      etter: { klient: tatt.klientnavn, adresse: tatt.redirect_uri, tilganger: tatt.tilganger },
    }))
  )
  return new WorkflowResponse(
    transform({ tatt }, ({ tatt }) => ({ redirect_uri: tatt.redirect_uri, state: tatt.state }))
  )
})

// Hun sa nei. Forespørselen er brukt, og klienten får access_denied.
export const avvisOauthForesporselWorkflow = createWorkflow("avvis-oauth-foresporsel", function (inn: { foresporsel: string }) {
  const tatt = taOauthForesporselStep(transform({ inn }, ({ inn }) => ({ id: inn.foresporsel, valgt: null })))
  return new WorkflowResponse(
    transform({ tatt }, ({ tatt }) => ({ redirect_uri: tatt.redirect_uri, state: tatt.state }))
  )
})

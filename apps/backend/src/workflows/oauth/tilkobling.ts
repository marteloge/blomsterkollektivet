import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { feil } from "../../lib/tekster"
import { OAUTH_MODULE } from "../../modules/oauth"
import type OauthService from "../../modules/oauth/service"
import { loggEndringStep } from "../bondeapi/logg"

// BONDEN TREKKER TILBAKE en tilkobling på /admin/ki. Tokenene slettes, så KI-tjenesten mister tilgangen fra neste
// kall. Tilkoblingen står igjen, merket, så loggen fortsatt viser hvem som gjorde hva.
type Inn = { bonde_id: string; id: string }
type Svar = { endret: boolean; klientnavn: string }

const trekkTilbakeOauthTilkoblingStep = createStep(
  "trekk-tilbake-oauth-tilkobling",
  async ({ bonde_id, id }: Inn, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    const [tilkobling] = await oauth.listOauthTilkoblings({ id, bonde_id }, { take: 1 })
    if (!tilkobling) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.oauth.fantIkkeTilkobling")
    }
    if (tilkobling.tilbakekalt_at) {
      return new StepResponse<Svar, string | null>({ endret: false, klientnavn: tilkobling.klientnavn }, null)
    }
    await oauth.updateOauthTilkoblings({ id, tilbakekalt_at: new Date() })
    await oauth.deleteOauthTokens({ tilkobling_id: id })
    return new StepResponse<Svar, string | null>({ endret: true, klientnavn: tilkobling.klientnavn }, id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(OAUTH_MODULE) as OauthService).updateOauthTilkoblings({ id, tilbakekalt_at: null })
    }
  }
)

export const trekkTilbakeOauthTilkoblingWorkflow = createWorkflow("trekk-tilbake-oauth-tilkobling", function (inn: Inn) {
  const svar = trekkTilbakeOauthTilkoblingStep(inn)
  loggEndringStep(
    transform({ inn, svar }, ({ inn, svar }) => ({
      bonde_id: inn.bonde_id,
      kilde: "bakrommet" as const,
      nokkel_id: inn.id,
      handling: "trekk_tilbake",
      mal_type: "tilkobling",
      mal_id: inn.id,
      etter: { klient: svar.klientnavn },
    }))
  )
  return new WorkflowResponse(svar)
})

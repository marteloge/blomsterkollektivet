import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import type { Klientdokument } from "../../lib/oauth"
import { OAUTH_MODULE } from "../../modules/oauth"
import type OauthService from "../../modules/oauth/service"

// KLIENTENE: dynamisk registrering (POST /oauth/register) og dokumentene (CIMD) som hentes fra client_id.

type NyKlient = {
  client_id: string
  navn: string
  redirect_uris: string[]
  klient_uri: string | null
  auth_metode: "none" | "client_secret_post" | "client_secret_basic"
  secret_hash: string | null
}

const registrerOauthKlientStep = createStep(
  "registrer-oauth-klient",
  async (inn: NyKlient, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    const ny = await oauth.createOauthKlients({ ...inn, type: "dcr", redirect_uris: inn.redirect_uris as never })
    return new StepResponse({ id: ny.id, opprettet: ny.created_at.toISOString() }, ny.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(OAUTH_MODULE) as OauthService).deleteOauthKlients(id)
    }
  }
)

export const registrerOauthKlientWorkflow = createWorkflow("registrer-oauth-klient", function (inn: NyKlient) {
  return new WorkflowResponse(registrerOauthKlientStep(inn))
})

type Forrige = { id: string; navn: string; redirect_uris: unknown; klient_uri: string | null; gyldig_til: Date | null }
type Angre = { forrige?: Forrige; laget?: string }

// Et dokument som er hentet på nytt, erstatter det forrige. Første gang lages klienten.
const lagreOauthKlientdokumentStep = createStep(
  "lagre-oauth-klientdokument",
  async (dokument: Klientdokument, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    const [finnes] = await oauth.listOauthKlients({ client_id: dokument.client_id }, { take: 1 })
    const felt = {
      navn: dokument.navn,
      redirect_uris: dokument.redirect_uris as never,
      klient_uri: dokument.klient_uri,
      gyldig_til: dokument.gyldig_til,
    }
    if (finnes) {
      const forrige: Forrige = {
        id: finnes.id,
        navn: finnes.navn,
        redirect_uris: finnes.redirect_uris,
        klient_uri: finnes.klient_uri,
        gyldig_til: finnes.gyldig_til,
      }
      await oauth.updateOauthKlients({ id: finnes.id, ...felt })
      return new StepResponse<string, Angre>(finnes.id, { forrige })
    }
    const ny = await oauth.createOauthKlients({
      ...felt,
      client_id: dokument.client_id,
      type: "cimd",
      auth_metode: "none",
      secret_hash: null,
    })
    return new StepResponse<string, Angre>(ny.id, { laget: ny.id })
  },
  async (angre, { container }) => {
    const oauth: OauthService = container.resolve(OAUTH_MODULE)
    if (angre?.laget) {
      await oauth.deleteOauthKlients(angre.laget)
    } else if (angre?.forrige) {
      await oauth.updateOauthKlients({ ...angre.forrige, redirect_uris: angre.forrige.redirect_uris as never })
    }
  }
)

export const lagreOauthKlientdokumentWorkflow = createWorkflow(
  "lagre-oauth-klientdokument",
  function (dokument: Klientdokument) {
    return new WorkflowResponse(lagreOauthKlientdokumentStep(dokument))
  }
)

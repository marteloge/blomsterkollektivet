import { deleteAuthIdentityStep, setAuthAppMetadataStep } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { z } from "@medusajs/framework/zod"
import { randomBytes } from "node:crypto"
import { sendInnloggingslenke } from "../../lib/epost/innlogging"
import {
  bevistAdresse,
  type Identitet,
  LENKE_VARER,
  lagretLenke,
  losPassordadresse,
  passordSomSkalGjoresUbrukelig,
} from "../../lib/innlogging"
import { norsk, type Sprak } from "../../lib/tekster"

// INNLOGGING MED LENKE PÅ E-POST, OG KOBLING TIL KONTOEN SOM FINNES (src/lib/innlogging.ts).

// POST /store/konto/lenke. Adressen i små bokstaver, som entity_id på identiteten lenken lager.
export const lenkeSkjema = z.object({
  epost: z.string().trim().toLowerCase().max(200).pipe(z.email(norsk("skjema.profil.epost"))),
})
export type LenkeInn = z.infer<typeof lenkeSkjema>

// Lager nøkkelen, lagrer sha256 av den med adressen i mellomlageret i 15 minutter, og sender e-posten. Samme arbeid
// enten adressen har konto eller ikke: kontoen slås ikke opp. Lagringen er den samme som setState i auth-modulen,
// så leverandøren lenke finner den med getState. Nøkkelen er aldri inn- eller utdata til steget, bare i e-posten.
const sendInnloggingslenkeStep = createStep(
  "send-innloggingslenke",
  async ({ epost, sprak }: { epost: string; sprak: Sprak }, { container }) => {
    // 32 tilfeldige byte. Står bare i e-posten.
    const nokkel = randomBytes(32).toString("base64url")
    await container.resolve(Modules.CACHING).set({
      key: lagretLenke(nokkel),
      data: { epost },
      ttl: LENKE_VARER,
      tags: [],
      options: { autoInvalidate: false },
    })
    await sendInnloggingslenke(container, { til: epost, sprak, nokkel })
    return new StepResponse({ sendt: true })
  }
)

export const sendInnloggingslenkeWorkflow = createWorkflow(
  "send-innloggingslenke",
  function (inn: { epost: string; sprak: Sprak }) {
    return new WorkflowResponse(sendInnloggingslenkeStep(inn))
  }
)

type Funn = { koblet: boolean; kunde_id: string | null; ubrukelig: string | null; slett: string | null }

// Hvilken konto identiteten skal kobles til, og om passordet på kontoen skal gjøres ubrukelig (sikkerhetsregelen i
// src/lib/innlogging.ts). Er identiteten alt koblet til en kunde, gjøres ingenting.
const finnKontoForIdentitetStep = createStep(
  "finn-konto-for-identitet",
  async ({ auth_identity_id }: { auth_identity_id: string }, { container }) => {
    const intet: Funn = { koblet: false, kunde_id: null, ubrukelig: null, slett: null }
    const identitet = await container
      .resolve(Modules.AUTH)
      .retrieveAuthIdentity(auth_identity_id, { relations: ["provider_identities"] })
    if (identitet.app_metadata?.customer_id) {
      return new StepResponse<Funn>({ ...intet, koblet: true })
    }
    // Eksakt treff på adressen i små bokstaver, aldri ilike: understrek og prosent er jokertegn der.
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const kontoMed = async (epost: string) =>
      (await query.graph({ entity: "customer", fields: ["id"], filters: { email: epost, has_account: true } })).data[0]
        ?.id as string | undefined
    // Bare en identitet med bevist adresse (google eller lenke) kobles. Aldri emailpass.
    const adresse = (identitet.provider_identities ?? []).map(bevistAdresse).find(Boolean)
    if (!adresse) {
      // Registrering med passord på en adresse som alt har konto: Medusas register lager emailpass-identiteten før
      // butikken prøver å lage kunden, som feiler. Identiteten blir hengende uten konto, og «Glemt passord» ville gitt
      // et passord som ikke logger inn noe sted. Den slettes, og bare den.
      const los = losPassordadresse(identitet as Identitet)
      return new StepResponse<Funn>(los && (await kontoMed(los)) ? { ...intet, slett: identitet.id } : intet)
    }
    const kunde_id = await kontoMed(adresse)
    if (!kunde_id) {
      return new StepResponse(intet)
    }
    const { data: identiteter } = await query.graph({
      entity: "auth_identity",
      fields: [
        "id",
        "app_metadata",
        "provider_identities.provider",
        "provider_identities.entity_id",
        "provider_identities.user_metadata",
      ],
      filters: { app_metadata: { customer_id: kunde_id } },
    })
    return new StepResponse<Funn>({
      ...intet,
      koblet: true,
      kunde_id,
      ubrukelig: passordSomSkalGjoresUbrukelig(kunde_id, adresse, identiteter as Identitet[], auth_identity_id),
    })
  }
)

// Gir passordet en tilfeldig verdi ingen kjenner. Identiteten blir stående, så «Glemt passord» virker og gir et
// passord bare den som eier adressen kan sette. Medusa setter password_updated_at, og bevis laget med passordet før
// det ble endret, avvises: økter og /auth/token/refresh av Medusa selv, bearer-bevis mot /store av
// avvisBevisFraForPassordbytte (src/lib/innloggingsvakt.ts). Den som laget kontoen med passord, er da logget ut.
// Ingen angring: feiler koblingen etterpå, står kontoen igjen med et ubrukelig passord. Det er trygt, for «Glemt
// passord» virker, og et nytt trykk kobler (da uten å røre passordet, som alt er ubrukelig).
const gjorPassordUbrukeligStep = createStep(
  "gjor-passord-ubrukelig",
  async ({ entity_id }: { entity_id: string }, { container }) => {
    const svar = await container
      .resolve(Modules.AUTH)
      .updateProvider("emailpass", { entity_id, password: randomBytes(32).toString("base64url") })
    if (!svar.success) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, svar.error ?? "Fikk ikke endret passordet")
    }
    return new StepResponse(null)
  }
)

// POST /store/konto/koble: kobler identiteten kunden logget inn med (google eller lenke) til kontoen med samme adresse.
// Passordet først, så koblingen. koblet er true når identiteten er (eller var) koblet til en kunde. En løs
// emailpass-identitet på en adresse som har konto, slettes (over), og svaret er koblet: false.
export const kobleIdentitetWorkflow = createWorkflow(
  "koble-identitet",
  function (inn: { auth_identity_id: string }) {
    const funn = finnKontoForIdentitetStep(inn)
    when({ funn }, ({ funn }) => !!funn.slett).then(() => {
      deleteAuthIdentityStep(transform({ funn }, ({ funn }) => ({ id: funn.slett! })))
    })
    when({ funn }, ({ funn }) => !!funn.ubrukelig).then(() => {
      gjorPassordUbrukeligStep(transform({ funn }, ({ funn }) => ({ entity_id: funn.ubrukelig! })))
    })
    when({ funn }, ({ funn }) => !!funn.kunde_id).then(() => {
      setAuthAppMetadataStep(
        transform({ funn, inn }, ({ funn, inn }) => ({
          authIdentityId: inn.auth_identity_id,
          actorType: "customer",
          value: funn.kunde_id!,
        }))
      )
    })
    return new WorkflowResponse(transform({ funn }, ({ funn }) => ({ koblet: funn.koblet })))
  }
)

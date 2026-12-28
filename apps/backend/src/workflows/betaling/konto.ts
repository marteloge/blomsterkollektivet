import { createHash } from "node:crypto"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, emitEventStep, releaseLockStep } from "@medusajs/medusa/core-flows"
import Stripe from "stripe"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { butikkadresse, VALUTA } from "../../lib/butikk"
import { betalingsdomene, STRIPE_VERSJON_V2, stripe, stripeErPa } from "../../lib/stripe"
import { feil } from "../../lib/tekster"
import {
  kontolas,
  kontoStatus,
  kontoutskrift,
  organisasjonsnummer,
  telefonE164,
} from "../../lib/utbetaling"
import { butikkLenke } from "../../lib/varsel"

// BONDENS KONTO HOS STRIPE (modellen punkt 3, docs/betaling-i-kassen.md). Bonden er selgeren og har sin egen konto, laget med
// Accounts v2. Utbetalingen settes til manuell rett etter at kontoen er laget, så pengene står til pakkene er sendt
// (src/workflows/betaling/utbetal.ts). Bonden fyller ut resten i Stripes eget skjema, gjennom en kontolenke.
//
// kobleTilStripeWorkflow: lager kontoen første gang og gir en lenke til skjemaet. Har hun alt en konto, får hun bare
// en ny lenke. Låsen per bonde og Idempotency-Key gjør at to trykk aldri lager to kontoer.
// oppdaterKontostatusWorkflow: leser kontoen hos Stripe og skriver betaling_klar, utbetaling_klar og stripe_krav på
// bonden, og setter utbetalingen tilbake til manuell hvis noen har endret den. Registrerer også butikkens domene på
// kontoen, så Apple Pay og Google Pay vises i kassen. Kalles fra webhooken når account.updated kommer
// (src/api/hooks/stripe), og når bonden åpner /admin/utbetaling.

const V2 = { apiVersion: STRIPE_VERSJON_V2 }

// Kontoen kan ta imot kort for første gang: { bonde_id }. E-posten «du kan ta imot betaling» henges på denne
// (docs/epost.md). Siden /admin/utbetaling lover den når Stripe sjekker opplysningene.
export const STRIPE_KONTO_KLAR = "stripe.konto_klar"

// Stripe tar bare adresser med https. Lokalt er butikken http://localhost, og da spør Stripe om nettsiden selv.
const offentlig = (adresse: string) => (adresse.startsWith("https://") ? adresse : undefined)

type Bondeinfo = {
  id: string
  handle: string
  merke: string
  land: string
  sprak: string
  firmanavn: string | null
  orgnr: string | null
  telefon: string | null
  epost: string | null
  stripe_konto: string | null
  innlogging: string | null
}

async function lesBonde(container: MedusaContainer, bonde_id: string): Promise<Bondeinfo> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: [
      "id", "handle", "merke", "land", "sprak", "firmanavn", "orgnr", "telefon", "epost", "stripe_konto",
      "customers.email",
    ],
    filters: { id: bonde_id },
  })
  const b = data[0]
  if (!b) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Fant ikke bonden ${bonde_id}`)
  }
  return {
    id: b.id,
    handle: b.handle,
    merke: b.merke,
    land: b.land,
    sprak: b.sprak,
    firmanavn: b.firmanavn ?? null,
    orgnr: b.orgnr ?? null,
    telefon: b.telefon ?? null,
    epost: b.epost ?? null,
    stripe_konto: b.stripe_konto ?? null,
    innlogging: (b.customers ?? []).find((k) => k?.email)?.email ?? null,
  }
}

// Det vi vet om henne, fylt ut på forhånd så hun slipper å skrive det i Stripes skjema. Det som ikke har riktig
// form, sendes ikke, for da avviser Stripe hele kontoen. Navnet hennes står på kundens kontoutskrift.
function kontoparametre(bonde: Bondeinfo, side: string): Stripe.V2.Core.AccountCreateParams {
  const epost = bonde.epost || bonde.innlogging || undefined
  const telefon = telefonE164(bonde.telefon, bonde.land) ?? undefined
  const orgnr = organisasjonsnummer(bonde.orgnr, bonde.land)
  const utskrift = kontoutskrift(bonde.merke)
  const nettside = offentlig(side)
  const foretak = {
    ...(bonde.firmanavn ? { registered_name: bonde.firmanavn } : {}),
    ...(orgnr ? { id_numbers: [orgnr] } : {}),
    ...(telefon ? { phone: telefon } : {}),
  }
  return {
    contact_email: epost,
    contact_phone: telefon,
    display_name: bonde.merke,
    dashboard: "express",
    identity: { country: bonde.land, ...(Object.keys(foretak).length ? { business_details: foretak } : {}) },
    configuration: {
      merchant: {
        capabilities: { card_payments: { requested: true } },
        ...(utskrift ? { statement_descriptor: { descriptor: utskrift } } : {}),
        support: { email: epost, phone: telefon, url: nettside },
      },
    },
    defaults: {
      currency: VALUTA,
      locales: [bonde.sprak as Stripe.V2.Core.AccountCreateParams.Defaults.Locale],
      profile: { business_url: nettside, doing_business_as: bonde.merke },
      responsibilities: { fees_collector: "stripe", losses_collector: "stripe" },
    },
    metadata: { bonde_id: bonde.id, handle: bonde.handle },
    include: ["configuration.merchant", "requirements"],
  }
}

// Utbetalingen holdes til vi sender den (POST /v1/balance_settings). Setter den til manuell når den ikke er det, og
// gir om den er bekreftet manuell hos Stripe etterpå (manuell), og om den måtte settes (satt).
async function sikreManuellUtbetaling(konto: string) {
  const s = stripe()
  const innstilling = await s.balanceSettings.retrieve({}, { stripeAccount: konto })
  if (innstilling.payments.payouts?.schedule?.interval === "manual") {
    return { manuell: true, satt: false }
  }
  const ny = await s.balanceSettings.update(
    { payments: { payouts: { schedule: { interval: "manual" } } } },
    { stripeAccount: konto }
  )
  return { manuell: ny.payments.payouts?.schedule?.interval === "manual", satt: true }
}

// APPLE PAY OG GOOGLE PAY vises bare i kassen når butikkens domene er registrert hos Stripe. Betalingen lages på
// bondens konto, så domenet må stå på hver konto (docs/betaling-i-kassen.md, «Apple Pay og Google Pay»). Stripe
// ordner godkjenningen hos Apple. Et domene kan være registrert uten at Apple eller Google godtok det, og da ber
// vi Stripe prøve på nytt. Et domene noen har slått av i Stripes kontrollpanel, lar vi være av.
// Gir null lokalt, der butikken ikke har https og ikke kan registreres.
async function sikreBetalingsdomene(konto: string) {
  const domene = betalingsdomene(butikkadresse())
  if (!domene) {
    return null
  }
  const s = stripe()
  const valg = { stripeAccount: konto }
  const [funnet] = (await s.paymentMethodDomains.list({ domain_name: domene, limit: 1 }, valg)).data
  let d = funnet ?? (await s.paymentMethodDomains.create({ domain_name: domene }, valg))
  if (d.enabled && (d.apple_pay.status !== "active" || d.google_pay.status !== "active")) {
    d = await s.paymentMethodDomains.validate(d.id, {}, valg)
  }
  return {
    domene,
    ny: !funnet,
    pa: d.enabled,
    apple_pay: d.apple_pay.status,
    google_pay: d.google_pay.status,
    feil: d.apple_pay.status_details?.error_message ?? d.google_pay.status_details?.error_message ?? null,
  }
}

const krevStripe = () => {
  if (!stripeErPa()) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.utbetaling.stripeAv")
  }
}

// Stripes egne feil (et felt Stripe ikke tar, en konto som er stengt) blir en melding bonden forstår. Det Stripe
// svarte, står i loggen.
const stripefeil = (container: MedusaContainer, hva: string, e: unknown) => {
  container.resolve(ContainerRegistrationKeys.LOGGER).error(`Stripe: ${hva} gikk ikke: ${(e as Error).message}`)
  return feil(MedusaError.Types.UNEXPECTED_STATE, "feil.utbetaling.stripeSvarteIkke")
}

// KOBLE TIL

const sikreStripeKontoStep = createStep(
  "sikre-stripe-konto",
  async ({ bonde_id }: { bonde_id: string }, { container }) => {
    krevStripe()
    const bonde = await lesBonde(container, bonde_id)
    let konto = bonde.stripe_konto
    if (!konto) {
      const params = kontoparametre(bonde, butikkLenke(container, `/bonde/${bonde.handle}`))
      // Samme bonde og samme opplysninger gir samme nøkkel, og Stripe gir da den samme kontoen. Har hun endret
      // profilen imellom, er det en ny nøkkel, men da har låsen alt sørget for at den første er lagret.
      const nokkel = `bk-konto-${bonde.id}-${createHash("sha256").update(JSON.stringify(params)).digest("hex").slice(0, 16)}`
      let ny: Stripe.V2.Core.Account
      try {
        ny = await stripe().v2.core.accounts.create(params, { ...V2, idempotencyKey: nokkel })
      } catch (e) {
        throw stripefeil(container, `kontoen til ${bonde.handle}`, e)
      }
      // Kontoen lagres før noe annet kan feile, så den aldri lages to ganger. Den er ikke klar før utbetalingen er
      // bekreftet manuell (oppdaterKontostatusWorkflow).
      const bonder: BondeService = container.resolve(BONDE_MODULE)
      await bonder.updateBondes({ id: bonde.id, stripe_konto: ny.id, ...kontoStatus(ny, false) })
      konto = ny.id
    }
    // Ved hvert trykk: feilet dette sist, prøves det igjen her.
    try {
      await sikreManuellUtbetaling(konto)
    } catch (e) {
      throw stripefeil(container, `manuell utbetaling for ${konto}`, e)
    }
    return new StepResponse(konto)
  }
)

const lagKontolenkeStep = createStep("lag-kontolenke", async ({ konto }: { konto: string }, { container }) => {
  try {
    const lenke = await stripe().v2.core.accountLinks.create(
      {
        account: konto,
        use_case: {
          type: "account_onboarding",
          account_onboarding: {
            // Lenken varer i 10 minutter. Er den gått ut, kommer hun tilbake til siden og trykker «Fortsett».
            refresh_url: butikkLenke(container, "/admin/utbetaling"),
            return_url: butikkLenke(container, "/admin/utbetaling?fra=stripe"),
          },
        },
      },
      V2
    )
    return new StepResponse(lenke.url)
  } catch (e) {
    throw stripefeil(container, `kontolenken til ${konto}`, e)
  }
})

export const kobleTilStripeWorkflow = createWorkflow("koble-til-stripe", (inn: { bonde_id: string }) => {
  const las = transform({ inn }, ({ inn }) => kontolas(inn.bonde_id))
  acquireLockStep({ key: las, timeout: 30, ttl: 60, executeOnSubWorkflow: true })
  const konto = sikreStripeKontoStep(inn)
  const url = lagKontolenkeStep({ konto })
  releaseLockStep({ key: las, executeOnSubWorkflow: true })
  return new WorkflowResponse({ url })
})

// STATUS

const oppdaterKontostatusStep = createStep(
  "oppdater-kontostatus",
  async ({ stripe_konto }: { stripe_konto: string }, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const [bonde] = await bonder.listBondes({ stripe_konto }, { take: 1, select: ["id", "betaling_klar"] })
    // En konto som ikke er en bondes (en annen plattform, en prøvekonto), lar vi være.
    if (!bonde || !stripeErPa()) {
      return new StepResponse(null)
    }
    const konto = await stripe().v2.core.accounts.retrieve(
      stripe_konto,
      { include: ["configuration.merchant", "requirements"] },
      V2
    )
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
    // Kan ikke manuell utbetaling bekreftes, er kontoen ikke klar, uansett hva Stripe sier om kort og utbetaling.
    const manuell = await sikreManuellUtbetaling(stripe_konto).catch((e: Error) => {
      logger.error(`Stripe: manuell utbetaling for ${stripe_konto} kunne ikke bekreftes: ${e.message}`)
      return { manuell: false, satt: false }
    })
    if (manuell.satt) {
      logger.warn(`Stripe: utbetalingen til ${stripe_konto} var ikke manuell, og er satt tilbake`)
    }
    const status = kontoStatus(konto, manuell.manuell)
    await bonder.updateBondes({ id: bonde.id, ...status })
    // Uten domenet virker kortfeltet likevel, bare uten Apple Pay og Google Pay. Det prøves igjen neste gang
    // statusen leses.
    if (status.betaling_klar) {
      await sikreBetalingsdomene(stripe_konto)
        .then((d) => {
          if (d && (!d.pa || d.apple_pay !== "active" || d.google_pay !== "active")) {
            logger.warn(
              `Stripe: ${d.domene} på ${stripe_konto} er ikke klart. På: ${d.pa}, Apple Pay: ${d.apple_pay}, ` +
                `Google Pay: ${d.google_pay}. ${d.feil ?? ""}`
            )
          } else if (d?.ny) {
            logger.info(`Stripe: ${d.domene} er registrert på ${stripe_konto}`)
          }
        })
        .catch((e: Error) => {
          logger.error(`Stripe: domenet for Apple Pay og Google Pay ble ikke registrert på ${stripe_konto}: ${e.message}`)
        })
    }
    return new StepResponse({
      bonde_id: bonde.id,
      ...status,
      satt_manuell: manuell.satt,
      ble_klar: status.betaling_klar && !bonde.betaling_klar,
    })
  }
)

// Avtalen med webhooken: navnet og inndataene endres ikke. Låsen per konto gjør at to account.updated som kommer
// samtidig, leses og skrives etter hverandre: bare den første ser at kontoen ble klar, så STRIPE_KONTO_KLAR (og
// e-posten) sendes én gang.
export const oppdaterKontostatusWorkflow = createWorkflow("oppdater-kontostatus", (inn: { stripe_konto: string }) => {
  const las = transform({ inn }, ({ inn }) => `stripe-status:${inn.stripe_konto}`)
  acquireLockStep({ key: las, timeout: 30, ttl: 60, executeOnSubWorkflow: true })
  const resultat = oppdaterKontostatusStep(inn)
  releaseLockStep({ key: las, executeOnSubWorkflow: true })
  when("konto-ble-klar", { resultat }, ({ resultat }) => !!resultat?.ble_klar).then(() => {
    emitEventStep({
      eventName: STRIPE_KONTO_KLAR,
      data: transform({ resultat }, ({ resultat }) => ({ bonde_id: resultat!.bonde_id })),
    })
  })
  return new WorkflowResponse(resultat)
})

// STRIPE-OVERSIKTEN: en lenke som logger henne inn i Stripes oversikt for kontoen sin.

const lagOversiktslenkeStep = createStep("lag-oversiktslenke", async ({ bonde_id }: { bonde_id: string }, { container }) => {
  krevStripe()
  const { stripe_konto } = await lesBonde(container, bonde_id)
  if (!stripe_konto) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.utbetaling.ingenKonto")
  }
  try {
    return new StepResponse((await stripe().accounts.createLoginLink(stripe_konto)).url)
  } catch (e) {
    if (e instanceof Stripe.errors.StripeInvalidRequestError) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.utbetaling.oversiktIkkeKlar")
    }
    throw stripefeil(container, `oversikten til ${stripe_konto}`, e)
  }
})

export const lagOversiktslenkeWorkflow = createWorkflow("lag-oversiktslenke", (inn: { bonde_id: string }) => {
  return new WorkflowResponse({ url: lagOversiktslenkeStep(inn) })
})

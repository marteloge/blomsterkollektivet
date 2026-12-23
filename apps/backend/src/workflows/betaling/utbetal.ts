import { randomUUID } from "node:crypto"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, emitEventStep, releaseLockStep } from "@medusajs/medusa/core-flows"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { VALUTA } from "../../lib/butikk"
import { stripe, stripeErPa } from "../../lib/stripe"
import {
  finnUtbetaling,
  kjorUtbetaling,
  LAS_LEVETID_MS,
  lesStripeordre,
  lesStripetall,
  lesTilgjengelig,
  META,
  skrivMerking,
  STRIPE_TIDSFRIST_MS,
  UTEN_MERKING,
  utbetalingslas,
  utbetalingssvar,
} from "../../lib/utbetaling"

// UTBETALING TIL BONDEN (modellen punkt 3). Pengene står på bondens konto hos Stripe til bestillingen er sendt.
// utbetalWorkflow betaler ut det som er klart for én bonde, i én utbetaling. Den kjøres når en bestilling er merket
// sendt (src/subscribers/utbetal-sendt.ts), og hver dag for alle bønder med konto (src/jobs/utbetal-alle.ts).
//
// Reglene for en kjøring står ved kjorUtbetaling i src/lib/utbetaling.ts: høyst 100 ordre og en fast tidsfrist, så
// den alltid er ferdig lenge før låsen per bonde går ut (LAS_LEVETID_MS), merking med kjøringens egen nøkkel før
// tallene leses, og bare egen merking fjernes. Rekkefølgen er:
// 1. Ordrene merkes med kjøringens nøkkel (metadata.utbetaling_nokkel). Tallene leses hos Stripe, og det som ikke
//    skal betales ut nå, frigis igjen.
// 2. Beløpet skrives på ordrene som skal med (utbetaling_ore), og utbetalingen lages hos Stripe med nøkkelen som
//    Idempotency-Key og i metadata.nokkel.
// 3. Id-en til utbetalingen skrives på ordrene (metadata.utbetaling_id).
// Stopper en kjøring mellom 1 og 3, har ordrene en nøkkel uten id. Når den merkingen er eldre enn låsens levetid,
// slår neste kjøring opp nøkkelen hos Stripe: finnes utbetalingen, skrives id-en, og ellers fjernes merkingen så
// ordrene kan betales ut på nytt. En merket ordre er aldri med i en ny utbetaling, så ingen ordre betales ut to ganger.
//
// Det som betales ut fordi betalingen er 85 dager gammel og pakken ikke er sendt, gir administrator beskjed
// (UTBETALT_UTEN_SENDING, src/subscribers/utbetalt-uten-sending.ts).

export const UTBETALT_UTEN_SENDING = "utbetaling.uten_sending"
// Hendelsene e-posten til bonden henges på (docs/epost.md: «utbetaling på vei» og «utbetaling feilet»).
// UTBETALING_LAGET: { bonde_id, utbetaling_id, belop (kroner), ordre (ordrenumrene) }, når en ny utbetaling er laget.
// UTBETALING_FEILET: { bonde_id, utbetaling_id, ordre }, når Stripe sier at utbetalingen feilet eller ble stoppet.
export const UTBETALING_LAGET = "utbetaling.laget"
export const UTBETALING_FEILET = "utbetaling.feilet"

// Låsen per bonde, i sekunder. Den varer lenger enn en kjøring kan vare (kjorUtbetaling).
const LAS_SEKUNDER = LAS_LEVETID_MS / 1000

const utbetalStep = createStep("utbetal", async ({ bonde_id }: { bonde_id: string }, { container }) => {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "stripe_konto", "utbetaling_klar"],
    filters: { id: bonde_id },
  })
  const konto = data[0]?.stripe_konto
  if (!konto || !stripeErPa()) {
    return new StepResponse(utbetalingssvar("ingen_konto"))
  }
  const ordremodul = container.resolve(Modules.ORDER)
  const svar = await kjorUtbetaling({
    klar: !!data[0].utbetaling_klar,
    na: () => Date.now(),
    nyNokkel: () => `utb_${bonde_id}_${randomUUID()}`,
    lesOrdre: () => lesStripeordre(container, bonde_id, konto),
    lesMetadata: async (ider) =>
      new Map(
        (await ordremodul.listOrders({ id: ider }, { select: ["id", "metadata"] })).map((o) => [
          o.id,
          (o.metadata ?? {}) as Record<string, unknown>,
        ])
      ),
    skriv: (felt) => skrivMerking(container, felt),
    lesTall: (betaling) => lesStripetall(konto, betaling),
    tilgjengelig: () => lesTilgjengelig(konto),
    finnUtbetaling: (nokkel, merket_at) => finnUtbetaling(konto, nokkel, merket_at),
    lagUtbetaling: ({ belop, nokkel, ordre }) =>
      stripe().payouts.create(
        { amount: belop, currency: VALUTA, metadata: { nokkel, bonde_id, ordre: ordre.join(" ").slice(0, 500) } },
        { stripeAccount: konto, idempotencyKey: nokkel, timeout: STRIPE_TIDSFRIST_MS }
      ),
  })
  return new StepResponse(svar)
})

export const utbetalWorkflow = createWorkflow("utbetal", (inn: { bonde_id: string }) => {
  const las = transform({ inn }, ({ inn }) => utbetalingslas(inn.bonde_id))
  acquireLockStep({ key: las, timeout: 10, ttl: LAS_SEKUNDER, executeOnSubWorkflow: true })
  const resultat = utbetalStep(inn)
  when("utbetaling-laget", { resultat }, ({ resultat }) => !!resultat.utbetaling).then(() => {
    emitEventStep({
      eventName: UTBETALING_LAGET,
      data: transform({ inn, resultat }, ({ inn, resultat }) => ({
        bonde_id: inn.bonde_id,
        utbetaling_id: resultat.utbetaling!.id,
        belop: resultat.utbetaling!.belop,
        ordre: resultat.ordre,
      })),
    }).config({ name: "send-utbetaling-laget" })
  })
  when("varsle-uten-sending", { resultat }, ({ resultat }) => resultat.uten_sending.length > 0).then(() => {
    emitEventStep({
      eventName: UTBETALT_UTEN_SENDING,
      data: transform({ inn, resultat }, ({ inn, resultat }) => ({
        bonde_id: inn.bonde_id,
        utbetaling_id: resultat.utbetaling?.id ?? resultat.fullfort[0] ?? null,
        ordre: resultat.uten_sending,
      })),
    }).config({ name: "send-uten-sending" })
  })
  releaseLockStep({ key: las, executeOnSubWorkflow: true })
  return new WorkflowResponse(resultat)
})

// FEILET UTBETALING (payout.failed, payout.canceled): pengene er tilbake på saldoen hos Stripe. Merkingen fjernes
// fra ordrene i utbetalingen, så de betales ut på nytt neste gang. Kalles fra webhooken
// (src/api/hooks/stripe) med kontoen hendelsen kom fra og id-en til utbetalingen.

const finnBondeForKontoStep = createStep(
  "finn-bonde-for-konto",
  async ({ stripe_konto }: { stripe_konto: string }, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const [bonde] = await bonder.listBondes({ stripe_konto }, { take: 1, select: ["id"] })
    return new StepResponse(bonde?.id ?? null)
  }
)

const nullstillUtbetalingStep = createStep(
  "nullstill-utbetaling",
  async (
    { bonde_id, stripe_konto, utbetaling_id }: { bonde_id: string | null; stripe_konto: string; utbetaling_id: string },
    { container }
  ) => {
    if (!bonde_id) {
      return new StepResponse({ ordre: [] as number[] })
    }
    const ordre = (await lesStripeordre(container, bonde_id, stripe_konto)).filter(
      (o) => o.metadata[META.id] === utbetaling_id
    )
    await skrivMerking(container, new Map(ordre.map((o) => [o.id, UTEN_MERKING])))
    return new StepResponse({ ordre: ordre.map((o) => o.nummer) })
  }
)

export const nullstillUtbetalingWorkflow = createWorkflow(
  "nullstill-utbetaling",
  (inn: { stripe_konto: string; utbetaling_id: string }) => {
    const bonde_id = finnBondeForKontoStep(inn)
    const las = transform({ inn, bonde_id }, ({ inn, bonde_id }) => utbetalingslas(bonde_id ?? inn.stripe_konto))
    acquireLockStep({ key: las, timeout: 30, ttl: LAS_SEKUNDER, executeOnSubWorkflow: true })
    const resultat = nullstillUtbetalingStep(transform({ inn, bonde_id }, ({ inn, bonde_id }) => ({ ...inn, bonde_id })))
    when("utbetaling-feilet", { bonde_id }, ({ bonde_id }) => !!bonde_id).then(() => {
      emitEventStep({
        eventName: UTBETALING_FEILET,
        data: transform({ inn, bonde_id, resultat }, ({ inn, bonde_id, resultat }) => ({
          bonde_id: bonde_id!,
          utbetaling_id: inn.utbetaling_id,
          ordre: resultat.ordre,
        })),
      })
    })
    releaseLockStep({ key: las, executeOnSubWorkflow: true })
    return new WorkflowResponse(resultat)
  }
)

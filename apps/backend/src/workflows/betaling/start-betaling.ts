import { ContainerRegistrationKeys, MathBN, MedusaError, Modules } from "@medusajs/framework/utils"
import type { BigNumberInput } from "@medusajs/framework/types"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  acquireLockStep,
  createPaymentCollectionForCartWorkflow,
  createPaymentSessionsWorkflow,
  refreshPaymentCollectionForCartWorkflow,
  releaseLockStep,
} from "@medusajs/medusa/core-flows"
import { kontrollerKasse, lesKortkrav, VILKARSVERSJON } from "../../lib/kasse"
import { STRIPE_BETALING, stripe, stripeErPa, tilOre } from "../../lib/stripe"
import { feil } from "../../lib/tekster"

// KUNDEN BETALER MED KORT (POST /store/brett/:id/betaling). Se docs/betaling-i-kassen.md.
//
// Kunden har sett summen, krysset av for vilkårene og trykket på knappen. Før kortet reserveres, kontrolleres brettet
// slik kassen gjør det til slutt (lageret, fristen, frakten, rabatten, én bestilling per dropp), og bonden må ha en
// konto hos Stripe som kan ta imot kort. Kontoen, beløpet og andelen vår regnes her, fra handlekurven og bonden
// (lesKortkrav i src/lib/kasse.ts). Nettleseren får bare det den trenger for å bekrefte kortet: client_secret.
//
// Betalingen lages som en økt i Medusa med leverandøren pp_bk-stripe_kort (src/modules/stripe-betaling). Finnes det
// alt en økt med samme konto, beløp og andel som ikke er brukt opp (et nytt trykk, eller en annen fane), brukes den.
// Ellers lager Medusa en ny, og den gamle kanselleres hos Stripe. Alt skjer under låsen på handlekurven, med samme
// nøkkel som resten av kassen.
//
// Tidspunktet for vilkårene lagres her, for fullføringen kan komme fra Stripe (/hooks/stripe) når kunden har lukket
// fanen etter bankens kontroll.
//
// Kortfeltet i butikken vises før betalingen finnes (Stripes «deferred intent»), med summen kunden ser. Den summen
// sendes med. Har summen endret seg siden (en rabattkode er stoppet, brettet er endret i en annen fane), lages ingen
// betaling, og svaret er 409 med feil.kasse.summenEndret.

type Inn = { cart_id: string; kunde_id?: string; belop_ore: number }

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

// Øktene som kan brukes igjen: ikke godkjent eller kansellert i Medusa.
const APNE_OKTER = ["pending", "requires_more"]
// Betalingen hos Stripe kan fortsatt bekreftes, eller er alt reservert.
const APNE_BETALINGER = ["requires_payment_method", "requires_confirmation", "requires_action", "requires_capture"]

type Metadata = Record<string, unknown> | null

const forberedKortbetalingStep = createStep(
  "forbered-kortbetaling",
  async (inn: Inn, { container }) => {
    if (!stripeErPa()) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.manuellBetaling")
    }
    const { data: kurver } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "cart",
      fields: [
        "id", "email", "completed_at", "metadata", "customer_id", "customer.has_account", "total", "shipping_methods.id",
        "payment_collection.id", "payment_collection.amount",
        "payment_collection.payment_sessions.id", "payment_collection.payment_sessions.provider_id",
        "payment_collection.payment_sessions.status", "payment_collection.payment_sessions.amount",
        "payment_collection.payment_sessions.data",
      ],
      filters: { id: inn.cart_id },
    })
    const kurv = kurver[0]
    if (!kurv || kurv.completed_at || (kurv.customer?.has_account && kurv.customer_id !== inn.kunde_id)) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
    }
    if (!kurv.email || !(kurv.shipping_methods ?? []).length) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.ikkeLevering")
    }
    await kontrollerKasse(container, inn.cart_id, { betaling: false })
    const krav = await lesKortkrav(container, inn.cart_id)
    if (!krav.klar || !krav.konto) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.betalingIkkeKlar")
    }
    if (inn.belop_ore !== krav.belop_ore) {
      throw feil(MedusaError.Types.CONFLICT, "feil.kasse.summenEndret")
    }
    // Betalingssamlingen kan stå med en gammel sum: brettet endres gjennom våre egne arbeidsflyter, som ikke rører
    // den. Da har øktene i den også gammel sum, ingen av dem brukes igjen under, og samlingen rettes rett etter dette
    // steget (refreshPaymentCollectionForCartWorkflow i arbeidsflyten), som også kansellerer de gamle betalingene.
    const samling = kurv.payment_collection

    let gjenbruk: string | null = null
    for (const okt of samling?.payment_sessions ?? []) {
      const data = (okt?.data ?? {}) as Record<string, unknown>
      if (
        okt?.provider_id !== STRIPE_BETALING ||
        !APNE_OKTER.includes(okt.status) ||
        tilOre(tall(okt.amount)) !== krav.belop_ore ||
        data.konto !== krav.konto ||
        data.avgift_ore !== krav.avgift_ore ||
        typeof data.id !== "string"
      ) {
        continue
      }
      const pi = await stripe().paymentIntents.retrieve(data.id, {}, { stripeAccount: krav.konto })
      if (
        APNE_BETALINGER.includes(pi.status) &&
        pi.amount === krav.belop_ore &&
        (pi.application_fee_amount ?? 0) === krav.avgift_ore &&
        pi.metadata?.cart_id === inn.cart_id
      ) {
        gjenbruk = pi.client_secret
      }
    }

    const forrige = (kurv.metadata ?? null) as Metadata
    await container.resolve(Modules.CART).updateCarts([
      {
        id: kurv.id,
        metadata: { ...(forrige ?? {}), vilkar: VILKARSVERSJON, vilkar_godtatt_at: new Date().toISOString() },
      },
    ])
    return new StepResponse(
      { krav: { ...krav, konto: krav.konto }, samling_id: samling?.id ?? null, gjenbruk },
      { id: kurv.id, metadata: forrige }
    )
  },
  async (forrige, { container }) => {
    if (!forrige) {
      return
    }
    await container.resolve(Modules.CART).updateCarts([{ id: forrige.id, metadata: forrige.metadata }])
  }
)

export const startBetalingWorkflow = createWorkflow("start-betaling", (inn: Inn) => {
  acquireLockStep({ key: inn.cart_id, timeout: 30, ttl: 120, executeOnSubWorkflow: true })
  const { krav, samling_id, gjenbruk } = forberedKortbetalingStep(inn)
  // Samlingen får handlekurvens sum, og økter med gammel sum slettes (leverandøren kansellerer dem hos Stripe).
  // Stemmer summen alt, skjer ingenting.
  when("rett-betalingssamlingen", { samling_id, gjenbruk }, ({ samling_id, gjenbruk }) => !gjenbruk && !!samling_id).then(() => {
    refreshPaymentCollectionForCartWorkflow.runAsStep({
      input: transform({ inn }, ({ inn }) => ({ cart_id: inn.cart_id })),
    })
  })
  const ny = when("ny-betalingssamling", { samling_id, gjenbruk }, ({ samling_id, gjenbruk }) => !gjenbruk && !samling_id).then(
    () => createPaymentCollectionForCartWorkflow.runAsStep({ input: transform({ inn }, ({ inn }) => ({ cart_id: inn.cart_id })) })
  )
  const okt = when("ny-kortbetaling", { gjenbruk }, ({ gjenbruk }) => !gjenbruk).then(() =>
    createPaymentSessionsWorkflow.runAsStep({
      input: transform({ krav, samling_id, ny }, ({ krav, samling_id, ny }) => ({
        payment_collection_id: (samling_id ?? ny?.id) as string,
        provider_id: STRIPE_BETALING,
        data: { konto: krav.konto, avgift_ore: krav.avgift_ore, metadata: krav.metadata },
      })),
    })
  )
  releaseLockStep({ key: inn.cart_id, executeOnSubWorkflow: true })
  return new WorkflowResponse(
    transform({ krav, gjenbruk, okt }, ({ krav, gjenbruk, okt }) => ({
      client_secret: (gjenbruk ?? (okt?.data?.client_secret as string | undefined)) as string,
      konto: krav.konto,
      belop_ore: krav.belop_ore,
    }))
  )
})

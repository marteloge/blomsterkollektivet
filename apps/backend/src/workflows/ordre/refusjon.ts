import { z } from "@medusajs/framework/zod"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, refundPaymentWorkflow, releaseLockStep } from "@medusajs/medusa/core-flows"
import type { Kilde } from "../../modules/bondeapi/models/felles"
import { eldsteOrdre } from "../../lib/ordre"
import {
  belopForForsok,
  kontrollerMotStripe,
  kortbetaling,
  REFUSJONSFELT,
  refunderbar,
  refusjonsbelop,
  refusjonsfeil,
  refusjonsnokkel,
  usikkerRefusjon,
} from "../../lib/refusjon"
import { fraOre, stripe } from "../../lib/stripe"
import { STRIPE_TIDSFRIST_MS } from "../../lib/utbetaling"
import { feil, norsk } from "../../lib/tekster"
import { ordrelasFor } from "../kasse/fullfor-brett"
import { loggEndringStep } from "../bondeapi/logg"

// BONDEN BETALER TILBAKE en bestilling i droppet sitt, hel eller delvis (POST /store/bonde/ordre/:id/refusjon).
// Det går nøyaktig samme vei som «Refund» i Medusa-admin: Medusas refundPaymentWorkflow fører refusjonen på
// betalingen, leverandøren (src/modules/stripe-betaling) betaler tilbake hos Stripe med andelen vår i samme forhold,
// og src/subscribers/refusjon.ts sender e-post til kunden og bonden. Reglene står i src/lib/refusjon.ts.
//
// To like trykk gir én refusjon: låsen på bestillingen holdes fra betalingen leses til refusjonen er ført, og
// nøkkelen fra skjemaet (refusjonsnokkel) er refusjonens idempotency_key i Medusa og hos Stripe. Finnes et forsøk med
// samme nøkkel alt (også et som feilet), er det samme trykk igjen: beløpet er det samme som sist, og Medusas flyt
// kjøres på nytt, så den fører det som mangler uten at Stripe betaler tilbake en gang til.
//
// Et nytt trykk (ny nøkkel) stoppes når Stripe har betalt tilbake mer enn Medusa har ført (kontrollerMotStripe).
// Det skjer når noen har refundert rett hos Stripe, eller når et forsøk gikk hos Stripe uten at vi fikk svaret og
// bonden lastet siden på nytt. Da må det ryddes for hånd, ikke betales tilbake en gang til.
//
// Refusjonen kan ikke angres, så arbeidsflyten har ingen kompensasjon for den.

type Hvem = { bonde_id: string; kilde: Kilde; nokkel_id: string | null }

export const refusjonSkjema = z.object({
  // Kroner. Uten beløp: hele resten.
  belop: z
    .number()
    .positive(norsk("skjema.refusjon.belop"))
    .refine((b) => Math.abs(b * 100 - Math.round(b * 100)) < 1e-6, norsk("skjema.refusjon.belop"))
    .nullish(),
  // Lages av skjemaet hver gang det åpnes (crypto.randomUUID).
  nokkel: z.string().regex(/^[A-Za-z0-9-]{8,64}$/, norsk("skjema.refusjon.nokkel")),
})

type Inn = Hvem & { order_id: string; belop: number | null; nokkel: string }

const betalTilbakeStep = createStep("betal-tilbake", async (inn: Inn, { container }) => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: ordrer }, { data: bonder }] = await Promise.all([
    query.graph({
      entity: "order",
      fields: ["id", "display_id", "created_at", "dropp.bonde.id", ...REFUSJONSFELT],
      filters: { id: inn.order_id },
    }),
    query.graph({ entity: "bonde", fields: ["id", "stripe_konto"], filters: { id: inn.bonde_id } }),
  ])
  const bonde = { id: inn.bonde_id, stripe_konto: (bonder[0]?.stripe_konto as string | null | undefined) ?? null }
  const { nummer, betaling } = refunderbar(ordrer[0] as never, bonde, eldsteOrdre())
  const logg = container.resolve(ContainerRegistrationKeys.LOGGER)
  const idempotency_key = refusjonsnokkel(inn.nokkel)
  // Tidligere forsøk med samme nøkkel. Medusa soft-sletter et forsøk som feilet, så de må med.
  const forsok = (
    await container
      .resolve(Modules.PAYMENT)
      .listRefunds({ payment_id: betaling.id }, { withDeleted: true, select: ["id", "amount", "status", "idempotency_key"] })
  ).find((r) => r.idempotency_key === idempotency_key)
  const ferdig = forsok?.status === "succeeded"
  let ore: number
  if (forsok) {
    ore = belopForForsok(forsok, inn.belop)
  } else {
    ore = refusjonsbelop(betaling, inn.belop, nummer)
    let hos_stripe: number
    try {
      const pi = await stripe().paymentIntents.retrieve(
        betaling.stripe_id!,
        { expand: ["latest_charge"] },
        { stripeAccount: betaling.konto!, timeout: STRIPE_TIDSFRIST_MS }
      )
      hos_stripe = typeof pi.latest_charge === "object" ? (pi.latest_charge?.amount_refunded ?? 0) : 0
    } catch (e) {
      // Ingenting er sendt til Stripe ennå, så ingenting er betalt tilbake.
      logg.warn(`Refusjonen av ordre ${inn.order_id}: fikk ikke lest betalingen hos Stripe: ${(e as Error).message}`)
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.refusjon.stripeNede")
    }
    try {
      kontrollerMotStripe(hos_stripe, betaling, nummer)
    } catch (e) {
      logg.error(
        `Refusjonen av ordre ${inn.order_id} er stoppet: Stripe har betalt tilbake ${hos_stripe} øre, Medusa har ført ${betaling.refundert_ore} øre. Må ryddes for hånd.`
      )
      throw e
    }
  }
  const svar = (refundert_ore: number) => ({
    nummer,
    belop: fraOre(ore),
    refundert: fraOre(refundert_ore),
    igjen: fraOre(betaling.trukket_ore - refundert_ore),
    ny: !ferdig,
    for_ore: ferdig ? betaling.refundert_ore - ore : betaling.refundert_ore,
  })
  const { errors } = await refundPaymentWorkflow(container).run({
    input: {
      payment_id: betaling.id,
      amount: fraOre(ore),
      idempotency_key,
      created_by: inn.bonde_id,
      note: "Betalt tilbake av bonden i Bakrommet",
    },
    throwOnError: false,
  })
  if (errors.length) {
    logg.warn(`Refusjonen av ordre ${inn.order_id} gikk ikke: ${errors.map((e) => String(e.error?.message ?? e.error)).join("; ")}`)
    // En feil vi ikke kjenner: vi vet ikke om pengene gikk, så bonden får prøve igjen med samme nøkkel og beløp.
    throw refusjonsfeil(errors[0].error) ?? usikkerRefusjon()
  }
  // Det som er betalt tilbake nå, med denne refusjonen (og en fra admin i mellomtiden, om det skulle skje).
  const { data: etter } = await query.graph({ entity: "order", fields: ["id", ...REFUSJONSFELT], filters: { id: inn.order_id } })
  const refundert_ore = kortbetaling(etter[0] as never)?.refundert_ore ?? betaling.refundert_ore + (ferdig ? 0 : ore)
  return new StepResponse(svar(refundert_ore))
})

export const betalTilbakeWorkflow = createWorkflow("betal-tilbake", (inn: Inn) => {
  const las = transform({ inn }, ({ inn }) => ordrelasFor(inn.order_id))
  acquireLockStep({ key: las, timeout: 10, ttl: 120, executeOnSubWorkflow: true })
  const r = betalTilbakeStep(inn)
  loggEndringStep(
    transform({ inn, r }, ({ inn, r }) => ({
      bonde_id: inn.bonde_id,
      kilde: inn.kilde,
      nokkel_id: inn.nokkel_id,
      handling: "refusjon",
      mal_type: "ordre",
      mal_id: inn.order_id,
      for: { refundert: fraOre(r.for_ore) },
      etter: { refundert: r.refundert, belop: r.belop, ny: r.ny },
    }))
  )
  releaseLockStep({ key: las, executeOnSubWorkflow: true })
  return new WorkflowResponse(
    transform({ r }, ({ r }) => ({ nummer: r.nummer, belop: r.belop, refundert: r.refundert, igjen: r.igjen }))
  )
})

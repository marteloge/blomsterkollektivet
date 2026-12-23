import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { capturePaymentWorkflow } from "@medusajs/medusa/core-flows"
import { STRIPE_BETALING, stripe } from "../lib/stripe"
import { reparerKjopWorkflow } from "../workflows/kasse/reparer-kjop"
import { sendBestillingStoppet, varsleOmBetaling } from "../workflows/kasse/stripe-hendelse"

// KORTBETALINGER SOM HENGER (hver time). Kassen lager ordren, lenker den til droppet og trekker betalingen
// (src/workflows/kasse/fullfor-brett.ts). Stopper noe av dette midt i (Stripe svarte ikke, backend startet på nytt),
// rydder jobben opp i det som er fra de siste sju dagene, så lenge en reservasjon varer hos Stripe:
//
//   1. Betalinger som er godkjent i Medusa, men ikke trukket: trekket prøves igjen.
//   2. Ordre fra et brett som ikke er lenket til droppet, eller der kortet er reservert hos Stripe, men ikke godkjent
//      i Medusa: kjøpet repareres (src/workflows/kasse/reparer-kjop.ts), og betalingen trekkes.
//   3. Reservasjoner hos Stripe for brett som aldri ble en ordre: de kanselleres når de er eldre enn en time, og kunden
//      får e-post om at ingenting er trukket. Hendelsen fra Stripe har da prøvd i en time.
//
// Det jobben ikke klarer, får Marte e-post og varsel i admin om, én gang per betaling eller brett. Det som er yngre enn
// fem minutter, får være: kassen kan holde på med det.
const VENT = 5 * 60 * 1000
const TIME = 60 * 60 * 1000
const VARSLE_TREKK_ETTER = 24 * TIME
const UKE = 7 * 24 * TIME

// Feilene fra en arbeidsflyt er kopier av feilen, ikke Error.
const grunnAv = (errors: { error?: unknown }[]) =>
  errors
    .map(({ error }) => (error && typeof error === "object" && "message" in error ? String(error.message) : String(error)))
    .join("; ")

async function trekk(container: MedusaContainer, na: number) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const { data: betalinger } = await query.graph({
    entity: "payment",
    fields: ["id", "created_at", "payment_collection_id"],
    filters: { provider_id: STRIPE_BETALING, captured_at: null, canceled_at: null },
  })
  for (const betaling of betalinger) {
    const alder = na - new Date(betaling.created_at).getTime()
    if (alder < VENT) {
      continue
    }
    const { errors } = await capturePaymentWorkflow(container).run({
      input: { payment_id: betaling.id },
      throwOnError: false,
    })
    if (!errors.length) {
      logger.info(`Kortbetalingen ${betaling.id} er trukket på nytt forsøk.`)
      continue
    }
    const grunn = grunnAv(errors)
    logger.warn(`Kortbetalingen ${betaling.id} ble fortsatt ikke trukket: ${grunn}`)
    if (alder < VARSLE_TREKK_ETTER) {
      continue
    }
    const { data: koblinger } = await query.graph({
      entity: "order_payment_collection",
      fields: ["order_id", "order.display_id"],
      filters: { payment_collection_id: betaling.payment_collection_id },
    })
    const ordre = koblinger[0]
    await varsleOmBetaling(container, `trekk-feilet-${betaling.id}`, {
      emne: `Kortbetalingen for bestilling nr. ${ordre?.order?.display_id ?? "?"} er ikke trukket`,
      tekst:
        `Bestilling nr. ${ordre?.order?.display_id ?? "?"} er lagt inn, men kortbetalingen er bare reservert og ikke trukket. ` +
        `Jobben har prøvd i over et døgn. En reservasjon varer i sju dager hos Stripe. Sjekk betalingen i Stripe, ` +
        `eller trekk den fra ordren i admin. Siste feil: ${grunn}`,
      sti: ordre?.order_id ? `/orders/${ordre.order_id}` : "/orders",
    })
  }
}

async function reparerOrdre(container: MedusaContainer, na: number) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const { data: kurver } = await query.graph({
    entity: "cart",
    fields: [
      "id", "completed_at", "dropp.id",
      "payment_collection.payment_sessions.provider_id", "payment_collection.payments.provider_id",
    ],
    filters: { completed_at: { $gte: new Date(na - UKE) } },
  })
  const brett = kurver.filter((k) => k.dropp && k.completed_at && na - new Date(k.completed_at).getTime() >= VENT)
  if (!brett.length) {
    return
  }
  const { data: koblinger } = await query.graph({
    entity: "order_cart",
    fields: ["cart_id", "order_id"],
    filters: { cart_id: brett.map((k) => k.id) },
  })
  const ordreFor = new Map(koblinger.map((k) => [k.cart_id, k.order_id]))
  const { data: ordrer } = koblinger.length
    ? await query.graph({ entity: "order", fields: ["id", "dropp.id"], filters: { id: koblinger.map((k) => k.order_id) } })
    : { data: [] }
  const lenket = new Set(ordrer.flatMap((o) => (o.dropp ? [o.id] : [])))
  for (const kurv of brett) {
    const order_id = ordreFor.get(kurv.id)
    const kort = (kurv.payment_collection?.payment_sessions ?? []).some((s) => s?.provider_id === STRIPE_BETALING)
    const betalt = (kurv.payment_collection?.payments ?? []).some((p) => p?.provider_id === STRIPE_BETALING)
    if (order_id && lenket.has(order_id) && (!kort || betalt)) {
      continue
    }
    const { errors } = await reparerKjopWorkflow(container).run({ input: { cart_id: kurv.id }, throwOnError: false })
    if (!errors.length) {
      logger.info(`Kjøpet fra brettet ${kurv.id} stoppet midt i, og er reparert (ordre ${order_id ?? "?"}).`)
      continue
    }
    const grunn = grunnAv(errors)
    logger.warn(`Kjøpet fra brettet ${kurv.id} ble ikke reparert: ${grunn}`)
    if (na - new Date(kurv.completed_at!).getTime() < TIME) {
      continue
    }
    await varsleOmBetaling(container, `reparer-feilet-${kurv.id}`, {
      emne: "En bestilling stoppet midt i, og jobben fikk ikke gjort den ferdig",
      tekst:
        `Brettet ${kurv.id} ble en ordre, men ordren ble ikke lenket til droppet, eller kortet ble ikke godkjent og ` +
        `trukket. Bonden ser kanskje ikke bestillingen. Sjekk ordren i admin og betalingen hos Stripe. Siste feil: ${grunn}`,
      sti: order_id ? `/orders/${order_id}` : "/orders",
    })
  }
}

async function ryddReservasjoner(container: MedusaContainer, na: number) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const locking = container.resolve(Modules.LOCKING)
  const { data: bonder } = await query.graph({
    entity: "bonde",
    fields: ["id", "stripe_konto"],
    filters: { stripe_konto: { $ne: null } },
  })
  for (const { stripe_konto: konto } of bonder) {
    if (!konto) {
      continue
    }
    const liste = stripe().paymentIntents.list(
      { created: { gte: Math.floor((na - UKE) / 1000) }, limit: 100 },
      { stripeAccount: konto }
    )
    for await (const pi of liste) {
      const cart_id = pi.metadata?.cart_id
      if (pi.status !== "requires_capture" || !cart_id || na - pi.created * 1000 < TIME) {
        continue
      }
      try {
        // Under låsen på handlekurven, så kassen ikke fullfører samtidig.
        const kansellert = await locking.execute(
          cart_id,
          async () => {
            const { data } = await query.graph({
              entity: "cart",
              fields: ["id", "completed_at", "payment_collection.payment_sessions.provider_id", "payment_collection.payment_sessions.data"],
              filters: { id: cart_id },
            })
            const okt = (data[0]?.payment_collection?.payment_sessions ?? []).find((s) => s?.provider_id === STRIPE_BETALING)
            // Betalingen til en ordre: den repareres over, eller trekkes av kassen.
            if (data[0]?.completed_at && okt?.data?.id === pi.id) {
              return false
            }
            const fersk = await stripe().paymentIntents.retrieve(pi.id, {}, { stripeAccount: konto })
            if (fersk.status !== "requires_capture") {
              return false
            }
            await stripe().paymentIntents.cancel(pi.id, undefined, { stripeAccount: konto })
            return true
          },
          { timeout: 30 }
        )
        if (kansellert) {
          logger.info(`Reservasjonen ${pi.id} for brettet ${cart_id} ble aldri en ordre, og er kansellert.`)
          await sendBestillingStoppet(container, cart_id, pi.id)
        }
      } catch (e) {
        const grunn = e instanceof Error ? e.message : String(e)
        logger.warn(`Fikk ikke kansellert reservasjonen ${pi.id} for brettet ${cart_id}: ${grunn}`)
        await varsleOmBetaling(container, `reservasjon-feilet-${pi.id}`, {
          emne: "Et beløp står reservert på et kort uten bestilling",
          tekst:
            `Betalingen ${pi.id} hos Stripe er reservert for brettet ${cart_id}, men ble aldri en bestilling, og jobben ` +
            `fikk ikke kansellert den. Kanseller betalingen i Stripe, så kunden får beløpet frigitt. Siste feil: ${grunn}`,
          sti: "/orders",
        })
      }
    }
  }
}

export default async function trekkKortbetalinger(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const na = Date.now()
  // Hver del for seg: feiler én, gjøres de andre likevel.
  for (const [navn, del] of [
    ["trekk", trekk],
    ["reparer ordre", reparerOrdre],
    ["rydd reservasjoner", ryddReservasjoner],
  ] as const) {
    try {
      await del(container, na)
    } catch (e) {
      logger.error(`Jobben trekk-kortbetalinger (${navn}) feilet: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
}

export const config = {
  name: "trekk-kortbetalinger",
  schedule: "23 * * * *",
}

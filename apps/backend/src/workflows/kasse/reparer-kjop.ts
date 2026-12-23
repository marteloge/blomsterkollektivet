import { ContainerRegistrationKeys, MedusaError, OrderWorkflowEvents } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, authorizePaymentSessionStep, emitEventStep, releaseLockStep } from "@medusajs/medusa/core-flows"
import { STRIPE_BETALING } from "../../lib/stripe"
import { feil } from "../../lib/tekster"
import { knyttOrdreStep, lagerlas, trekkKortbetalingStep } from "./fullfor-brett"

// REPARERER ET KJØP SOM STOPPET MIDT I. Medusa lager ordren og setter handlekurven som kjøpt før kortet godkjennes i
// Medusa (completeCartWorkflow), og kassen lenker ordren til droppet og trekker etterpå (fullfor-brett.ts). Starter
// backend på nytt mellom disse, står ordren uten betaling i Medusa, uten lenke til droppet (bonden ser den ikke, og den
// betales aldri ut), eller med betalingen bare reservert.
//
// Her gjøres det som mangler, med de samme låsene som kassen: ordren lenkes til droppet (knyttOrdreTilDropp), kortet
// godkjennes i Medusa når økten ikke har noen betaling (authorizePaymentSessionStep spør Stripe), og betalingen trekkes.
// Alt tåler å gjøres to ganger. Kjøres av hendelsen fra Stripe når handlekurven alt er kjøpt (stripe-hendelse.ts), og
// av jobben src/jobs/trekk-kortbetalinger.ts.
//
// Hendelsen order.placed sendes av Medusa først når hele fullføringen er ferdig. Stoppet den før ordren ble lenket,
// fikk verken kunden kvitteringen eller bonden beskjed. Da sendes hendelsen her, når lenken lages
// (src/subscribers/ordre-lagt-inn.ts). Stoppet den etter lenken, er det bare trekket som mangler. E-postene kan da være
// borte, men de sendes ikke på nytt, for det kan ikke skilles fra et kjøp som gikk som det skulle.

type Inn = { cart_id: string }

const finnKjopStep = createStep("finn-kjop", async ({ cart_id }: Inn, { container }) => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: kurver } = await query.graph({
    entity: "cart",
    fields: [
      "id", "completed_at", "dropp.id",
      "payment_collection.payment_sessions.id", "payment_collection.payment_sessions.provider_id",
      "payment_collection.payments.provider_id",
    ],
    filters: { id: cart_id },
  })
  const kurv = kurver[0]
  const { data: koblinger } = await query.graph({ entity: "order_cart", fields: ["order_id"], filters: { cart_id } })
  const order_id = koblinger[0]?.order_id
  if (!kurv?.completed_at || !kurv.dropp || !order_id) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  const { data: ordrer } = await query.graph({ entity: "order", fields: ["id", "dropp.id"], filters: { id: order_id } })
  const samling = kurv.payment_collection
  const betalt = (samling?.payments ?? []).some((p) => p?.provider_id === STRIPE_BETALING)
  const okt = (samling?.payment_sessions ?? []).find((s) => s?.provider_id === STRIPE_BETALING)
  return new StepResponse({
    order_id,
    dropp_id: kurv.dropp.id,
    lenket: !!ordrer[0]?.dropp,
    okt_id: !betalt && okt ? okt.id : null,
  })
})

export const reparerKjopWorkflow = createWorkflow("reparer-kjop", (inn: Inn) => {
  acquireLockStep({ key: inn.cart_id, timeout: 30, ttl: 120, executeOnSubWorkflow: true }).config({
    name: "las-handlekurven",
  })
  const kjop = finnKjopStep(inn)
  // Lenken til droppet teller i regelen om én bestilling per dropp, som kassen leser under denne låsen.
  const las = transform({ kjop }, ({ kjop }) => lagerlas(kjop.dropp_id))
  acquireLockStep({ key: las, timeout: 30, ttl: 120, executeOnSubWorkflow: true }).config({ name: "las-droppets-lager" })
  const order_id = transform({ kjop }, ({ kjop }) => ({ order_id: kjop.order_id }))
  knyttOrdreStep(order_id)
  releaseLockStep({ key: las, executeOnSubWorkflow: true }).config({ name: "slipp-droppets-lager" })
  when("godkjenn-kortet", { kjop }, ({ kjop }) => !!kjop.okt_id).then(() => {
    authorizePaymentSessionStep(transform({ kjop }, ({ kjop }) => ({ id: kjop.okt_id as string, context: {} })))
  })
  trekkKortbetalingStep(order_id)
  when("ordren-er-lagt-inn", { kjop }, ({ kjop }) => !kjop.lenket).then(() => {
    emitEventStep({ eventName: OrderWorkflowEvents.PLACED, data: transform({ kjop }, ({ kjop }) => ({ id: kjop.order_id })) })
  })
  releaseLockStep({ key: inn.cart_id, executeOnSubWorkflow: true }).config({ name: "slipp-handlekurven" })
  return new WorkflowResponse(order_id)
})

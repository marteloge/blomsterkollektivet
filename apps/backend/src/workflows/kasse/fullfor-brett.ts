import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, capturePaymentWorkflow, completeCartWorkflow, releaseLockStep } from "@medusajs/medusa/core-flows"
import { erRegelbrudd, knyttOrdreTilDropp, kontrollerKasse, VILKARSVERSJON } from "../../lib/kasse"
import { tilleggTil } from "../../lib/ordre"
import { STRIPE_BETALING, stripe } from "../../lib/stripe"
import { feil } from "../../lib/tekster"

// SISTE TRINN I KASSEN: kunden har godtatt vilkårene og betalt. Brettet blir en ordre.
//
// Medusas egen fullføring (completeCartWorkflow) gjør jobben. Er handlekurven alt en ordre, gir den tilbake den samme
// ordren. Den låser handlekurven, men Medusa (2.25) hopper over låsen når den kjører inne i en annen arbeidsflyt, slik
// den gjør her. Derfor låser vi handlekurven selv, med id-en som nøkkel slik Medusa gjør (også betalingshendelser fra en
// betalingsleverandør bruker den nøkkelen), før noe leses eller skrives.
// Et dobbelt trykk venter da på det første og får den samme ordren. Reglene i droppet, lageret, frakten og
// betalingsmåten kontrolleres i fullføringen, mens låsene holdes (src/workflows/hooks/kontroller-brett.ts).
// Etterpå lenkes ordren til droppet, med selgeren og nøkkelen til kvitteringen (knyttOrdreTilDropp i src/lib/kasse.ts).
// Det skjer mens låsen på droppets lager holdes: regelen om én bestilling per kunde per dropp leser bestillingene
// gjennom den lenken (src/lib/tillegg.ts), så den neste som kommer, må se denne.
//
// Er brettet et tillegg til en bestilling, låses også bestillingen, med samme nøkkel som «pakket» og «sendt» bruker
// (src/workflows/ordre/ordre.ts). Da kan ikke bonden pakke bestillingen mens tillegget blir lagt inn.
//
// KORTBETALING (pp_bk-stripe_kort, src/modules/stripe-betaling): kortet er reservert hos Stripe før kassen kommer
// hit. Stopper bestillingen (utsolgt, droppet stengt, rabatten gjelder ikke), kanselleres reservasjonen, og ingenting
// er trukket (vaktKortbetalingStep). Stopper den av noe annet (Stripe eller databasen svarte ikke), står
// reservasjonen, så kassen, hendelsen fra Stripe eller jobben kan fullføre. Når ordren er laget, trekkes betalingen,
// mens låsen på handlekurven holdes, så et dobbelt trykk eller hendelsen fra Stripe aldri trekker to ganger. Stopper
// fullføringen etter at ordren er laget, reparerer src/workflows/kasse/reparer-kjop.ts den. Feiler trekket, står
// ordren: feilen logges, og jobben src/jobs/trekk-kortbetalinger.ts prøver igjen og varsler Marte når det ikke går.
// Kallet kan komme fra butikken eller fra Stripe (/hooks/stripe), når kunden lukket fanen etter bankens kontroll.

type Inn = { cart_id: string; kunde_id?: string }

// Låsen på lageret i et dropp. Kassen holder den mens brettet blir en ordre og pluggene reserveres. Den som endrer
// lageret i et dropp som er lagt ut, tar den samme låsen, så de to aldri skjer samtidig. Den tas etter låsen på
// handlekurven, aldri før, så to låser aldri venter på hverandre.
export const lagerlas = (dropp_id: string) => `dropp-lager-${dropp_id}`

// Låsen på én bestilling. Rekkefølgen er alltid handlekurven, bestillingen, lageret.
export const ordrelasFor = (order_id: string) => `ordre-${order_id}`

type Metadata = Record<string, unknown> | null

// Et gjestebrett som er kjøpt, gir id-en og nøkkelen til kvitteringen igjen bare så lenge kunden kan trenge det: et
// dobbelt trykk, banken som sender henne tilbake, eller en annen fane. Etterpå er handlekurvens id ingen nøkkel til
// kvitteringen. Den står blant annet i betalingens metadata hos bonden. Kvitteringen ligger i e-posten.
const GJEST_ETTER_KJOP = 30 * 60 * 1000

const forberedFullforingStep = createStep(
  "forbered-fullforing",
  async (inn: Inn, { container }) => {
    const { data: kurver } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "cart",
      fields: ["id", "email", "completed_at", "metadata", "customer_id", "customer.has_account", "dropp.id", "shipping_methods.id"],
      filters: { id: inn.cart_id },
    })
    const kurv = kurver[0]
    if (!kurv?.dropp || (kurv.customer?.has_account && kurv.customer_id !== inn.kunde_id)) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
    }
    const dropp_id = kurv.dropp.id
    const tillegg_til = tilleggTil(kurv.metadata)
    // Alt kjøpt: Medusa gir tilbake ordren som ble laget.
    if (kurv.completed_at) {
      if (!kurv.customer?.has_account && Date.now() - new Date(kurv.completed_at).getTime() > GJEST_ETTER_KJOP) {
        throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
      }
      return new StepResponse({ dropp_id, tillegg_til }, null)
    }
    if (!kurv.email || !(kurv.shipping_methods ?? []).length) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.ikkeLevering")
    }
    // Når og hvilke vilkår kunden godtok. Følger handlekurven over på ordren. Skrives rett på handlekurven:
    // updateCartWorkflow ville regnet brettet på nytt og laget betalingen om igjen. Med kort er tidspunktet lagret da
    // betalingen ble startet (src/workflows/betaling/start-betaling.ts), og det står.
    const forrige = (kurv.metadata ?? null) as Metadata
    const godtatt = forrige?.vilkar === VILKARSVERSJON && typeof forrige.vilkar_godtatt_at === "string"
    await container.resolve(Modules.CART).updateCarts([
      {
        id: kurv.id,
        metadata: {
          ...(forrige ?? {}),
          vilkar: VILKARSVERSJON,
          vilkar_godtatt_at: godtatt ? forrige.vilkar_godtatt_at : new Date().toISOString(),
        },
      },
    ])
    return new StepResponse({ dropp_id, tillegg_til }, { id: kurv.id, metadata: forrige })
  },
  async (forrige, { container }) => {
    if (!forrige) {
      return
    }
    await container.resolve(Modules.CART).updateCarts([{ id: forrige.id, metadata: forrige.metadata }])
  }
)

// Kortbetalingen på handlekurven, når den ikke er kjøpt. Stopper fullføringen etter dette av reglene i droppet,
// kanselleres reservasjonen hos Stripe. En betaling som ikke er reservert (kunden er midt i bankens kontroll), blir
// stående. Om det var reglene, avgjøres ved å kontrollere brettet på nytt, mens låsene fortsatt holdes: består
// brettet kontrollen nå, eller svarer ikke Stripe eller databasen, var feilen forbigående, og reservasjonen står.
const vaktKortbetalingStep = createStep(
  "vakt-kortbetaling",
  async ({ cart_id }: { cart_id: string }, { container }) => {
    const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "cart",
      fields: ["id", "completed_at", "payment_collection.payment_sessions.provider_id", "payment_collection.payment_sessions.data"],
      filters: { id: cart_id },
    })
    const okt = data[0]?.completed_at
      ? null
      : (data[0]?.payment_collection?.payment_sessions ?? []).find((s) => s?.provider_id === STRIPE_BETALING)
    const id = okt?.data?.id
    const konto = okt?.data?.konto
    return new StepResponse(
      undefined,
      typeof id === "string" && typeof konto === "string" ? { id, konto, cart_id } : null
    )
  },
  async (kort, { container }) => {
    if (!kort) {
      return
    }
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
    try {
      await kontrollerKasse(container, kort.cart_id)
      logger.warn(`Fullføringen av brettet ${kort.cart_id} stoppet, men brettet er i orden. Reservasjonen ${kort.id} står.`)
      return
    } catch (e) {
      if (!erRegelbrudd(e)) {
        logger.warn(
          `Fullføringen av brettet ${kort.cart_id} stoppet, og brettet kunne ikke kontrolleres på nytt. ` +
            `Reservasjonen ${kort.id} står: ${e instanceof Error ? e.message : String(e)}`
        )
        return
      }
    }
    try {
      const pi = await stripe().paymentIntents.retrieve(kort.id, {}, { stripeAccount: kort.konto })
      if (pi.status === "requires_capture") {
        await stripe().paymentIntents.cancel(kort.id, undefined, { stripeAccount: kort.konto })
        logger.info(`Bestillingen stoppet, og reservasjonen ${kort.id} for brettet ${kort.cart_id} er kansellert hos Stripe.`)
      }
    } catch (e) {
      logger.error(
        `Fikk ikke kansellert reservasjonen ${kort.id} for brettet ${kort.cart_id}: ${e instanceof Error ? e.message : String(e)}`
      )
    }
  }
)

// Trekker kortbetalingen på ordren. Er den alt trukket eller kansellert, skjer ingenting. Feiler trekket, står ordren:
// jobben src/jobs/trekk-kortbetalinger.ts prøver igjen.
export const trekkKortbetalingStep = createStep("trekk-kortbetaling", async ({ order_id }: { order_id: string }, { container }) => {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "order",
    fields: [
      "id", "payment_collections.payments.id", "payment_collections.payments.provider_id",
      "payment_collections.payments.captured_at", "payment_collections.payments.canceled_at",
    ],
    filters: { id: order_id },
  })
  const betalinger = (data[0]?.payment_collections ?? []).flatMap((pc) =>
    (pc?.payments ?? []).flatMap((p) =>
      p && p.provider_id === STRIPE_BETALING && !p.captured_at && !p.canceled_at ? [p.id] : []
    )
  )
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  for (const payment_id of betalinger) {
    const { errors } = await capturePaymentWorkflow(container).run({ input: { payment_id }, throwOnError: false })
    if (errors.length) {
      logger.error(
        `Ordren ${order_id} er laget, men kortbetalingen ${payment_id} ble ikke trukket. Jobben prøver igjen. ` +
          errors.map((e) => String(e.error?.message ?? e.error)).join("; ")
      )
    }
  }
  return new StepResponse(undefined)
})

// Gjøres det to ganger, skjer ingenting andre gang. Derfor ingen kompensasjon.
export const knyttOrdreStep = createStep("knytt-ordre", async ({ order_id }: { order_id: string }, { container }) => {
  await knyttOrdreTilDropp(container, order_id)
  return new StepResponse(undefined)
})

export const fullforBrettWorkflow = createWorkflow("fullfor-brett", (inn: Inn) => {
  acquireLockStep({ key: inn.cart_id, timeout: 30, ttl: 120, executeOnSubWorkflow: true }).config({
    name: "las-handlekurven",
  })
  const { dropp_id, tillegg_til } = forberedFullforingStep(inn)
  const ordrelas = transform({ tillegg_til }, ({ tillegg_til }) => ordrelasFor(tillegg_til ?? ""))
  when("las-bestillingen", { tillegg_til }, ({ tillegg_til }) => !!tillegg_til).then(() => {
    acquireLockStep({ key: ordrelas, timeout: 30, ttl: 120, executeOnSubWorkflow: true }).config({ name: "las-bestillingen" })
  })
  const las = transform({ dropp_id }, ({ dropp_id }) => lagerlas(dropp_id))
  acquireLockStep({ key: las, timeout: 30, ttl: 120, executeOnSubWorkflow: true }).config({ name: "las-droppets-lager" })
  vaktKortbetalingStep(transform({ inn }, ({ inn }) => ({ cart_id: inn.cart_id })))
  const ordre = completeCartWorkflow.runAsStep({
    input: transform({ inn }, ({ inn }) => ({ id: inn.cart_id })),
  })
  const order_id = transform({ ordre }, ({ ordre }) => ({ order_id: ordre.id }))
  knyttOrdreStep(order_id)
  releaseLockStep({ key: las, executeOnSubWorkflow: true }).config({ name: "slipp-droppets-lager" })
  trekkKortbetalingStep(order_id)
  when("slipp-bestillingen", { tillegg_til }, ({ tillegg_til }) => !!tillegg_til).then(() => {
    releaseLockStep({ key: ordrelas, executeOnSubWorkflow: true }).config({ name: "slipp-bestillingen" })
  })
  releaseLockStep({ key: inn.cart_id, executeOnSubWorkflow: true }).config({ name: "slipp-handlekurven" })
  return new WorkflowResponse({ order_id: ordre.id })
})

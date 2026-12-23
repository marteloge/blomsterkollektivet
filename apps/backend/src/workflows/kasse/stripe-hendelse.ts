import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import type Stripe from "stripe"
import { sendBestillingFeilet } from "../../lib/epost/ordre"
import { erRegelbrudd } from "../../lib/kasse"
import { STRIPE_BETALING, stripe } from "../../lib/stripe"
import { ADMIN_FORDI, beskjed } from "../../lib/epost/oppsett"
import { KOLLEKTIVET } from "../../lib/epost/tema"
import { adminEposter, adminLenke, sendEpost, sendTilAdminFeed } from "../../lib/varsel"
import { oppdaterKontostatusWorkflow } from "../betaling/konto"
import { nullstillUtbetalingWorkflow } from "../betaling/utbetal"
import { fullforBrettWorkflow } from "./fullfor-brett"
import { reparerKjopWorkflow } from "./reparer-kjop"

// HENDELSENE FRA STRIPE (POST /hooks/stripe). Signaturen er kontrollert i ruten. Hendelsene kommer fra bøndenes
// kontoer (Connect), så event.account er bondens konto. Se docs/betaling-i-kassen.md.
//
//   payment_intent.amount_capturable_updated  kortet er reservert. Kunden kan ha lukket fanen etter bankens kontroll,
//                                             så bestillingen fullføres her, med de samme låsene som fra butikken.
//                                             Er den alt fullført, gjøres det som eventuelt mangler (reparer-kjop.ts).
//   payment_intent.payment_failed             et kort er avvist. Etter AVVISTE_PER_BETALING kanselleres betalingen.
//   account.updated                           bondens konto er endret hos Stripe (src/workflows/betaling/konto.ts).
//   payout.failed, payout.canceled            utbetalingen kom ikke fram, og ordrene i den betales ut på nytt
//                                             (src/workflows/betaling/utbetal.ts).
//   charge.dispute.created, refund.failed     Marte får e-post og varsel i admin.
//
// Stripe sender en hendelse på nytt når svaret uteblir. Samme hendelse to ganger gjør ingenting to ganger: fullføringen
// og kontostatusen blir de samme, og varslene til Marte har hendelsens id som nøkkel.

// Feilene fra en arbeidsflyt er kopier av feilen, ikke Error.
const tekstAv = (e: unknown) =>
  e && typeof e === "object" && "message" in e && typeof e.message === "string" ? e.message : String(e)

// Varsel til Marte om noe med en betaling, én gang per nøkkel.
export async function varsleOmBetaling(
  container: MedusaContainer,
  nokkel: string,
  { emne, tekst, sti }: { emne: string; tekst: string; sti: string }
) {
  await sendTilAdminFeed(container, "betaling", { tittel: emne, tekst, nokkel })
  await sendEpost(container, "betaling", {
    til: await adminEposter(container),
    emne,
    // Administrator leser norsk.
    ...beskjed(KOLLEKTIVET, {
      sprak: "nb",
      emne,
      tekster: [tekst],
      knapp: { href: adminLenke(container, sti), tekst: "Åpne i admin" },
      fordi: [ADMIN_FORDI],
    }),
    nokkel,
  })
}

// Ordren betalingen hos Stripe hører til, gjennom handlekurven i metadata.
async function ordreFor(container: MedusaContainer, pi: Stripe.PaymentIntent | null) {
  const cart_id = pi?.metadata?.cart_id
  if (!cart_id) {
    return null
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: koblinger } = await query.graph({ entity: "order_cart", fields: ["order_id"], filters: { cart_id } })
  const order_id = koblinger[0]?.order_id
  if (!order_id) {
    return null
  }
  const { data } = await query.graph({
    entity: "order",
    fields: ["id", "display_id", "metadata"],
    filters: { id: order_id },
  })
  const ordre = data[0]
  const selger = (ordre?.metadata?.selger ?? null) as { merke?: string } | null
  return ordre ? { id: ordre.id, nummer: String(ordre.display_id ?? ""), merke: selger?.merke ?? "bonden" } : null
}

async function hentBetaling(id: string | Stripe.PaymentIntent | null, konto: string | undefined) {
  if (!id || !konto) {
    return null
  }
  return typeof id === "string" ? stripe().paymentIntents.retrieve(id, {}, { stripeAccount: konto }) : id
}

const kroner = (ore: number) => `${(ore / 100).toFixed(2).replace(".", ",")} kr`

// Bestillingen stoppet (utsolgt, stengt) etter at banken godkjente kortet, og kunden hadde lukket fanen. Hun får vite
// det, og at ingenting er trukket. Er brettet likevel kjøpt imens (fra fanen), sendes ingenting. Én gang per betaling,
// og bare når brettet har en e-post. Brukes også av jobben når den kansellerer en reservasjon som ble hengende.
export async function sendBestillingStoppet(container: MedusaContainer, cart_id: string, pi_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "cart",
    fields: ["id", "completed_at", "email", "metadata", "dropp.navn", "dropp.handle", "dropp.bonde.handle"],
    filters: { id: cart_id },
  })
  const kurv = data[0]
  const bonde = kurv?.dropp?.bonde?.handle
  if (!kurv || kurv.completed_at || !kurv.email || !kurv.dropp?.handle || !bonde) {
    return
  }
  await sendBestillingFeilet(container, {
    epost: kurv.email,
    sprak: typeof kurv.metadata?.sprak === "string" ? kurv.metadata.sprak : "nb",
    bonde,
    dropp: { navn: kurv.dropp.navn ?? "", handle: kurv.dropp.handle },
    nokkel: `bestilling-feilet-${pi_id}`,
  })
}

// Kortet er reservert. Fullfører bestillingen når handlekurven har denne betalingen og ikke er kjøpt ennå. Er den alt
// kjøpt, men fullføringen stoppet etter at ordren ble laget, gjøres resten (src/workflows/kasse/reparer-kjop.ts).
// Stopper bestillingen av reglene i droppet, får kunden e-post, og svaret til Stripe er 200. Stopper den av noe annet
// (låsen kom ikke, Stripe eller databasen svarte ikke), kastes feilen, ruten svarer med en feil, og Stripe sender
// hendelsen på nytt. Reservasjonen står imens (vaktKortbetalingStep i fullfor-brett.ts).
async function reservert(container: MedusaContainer, pi: Stripe.PaymentIntent) {
  const cart_id = pi.metadata?.cart_id
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (!cart_id || pi.status !== "requires_capture") {
    return
  }
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "cart",
    fields: [
      "id", "completed_at", "customer_id",
      "payment_collection.payment_sessions.provider_id", "payment_collection.payment_sessions.data",
    ],
    filters: { id: cart_id },
  })
  const kurv = data[0]
  const okt = (kurv?.payment_collection?.payment_sessions ?? []).find((s) => s?.provider_id === STRIPE_BETALING)
  if (!kurv || okt?.data?.id !== pi.id) {
    return
  }
  if (kurv.completed_at) {
    await reparerKjopWorkflow(container).run({ input: { cart_id } })
    return
  }
  const { result, errors } = await fullforBrettWorkflow(container).run({
    input: { cart_id, kunde_id: kurv.customer_id ?? undefined },
    throwOnError: false,
  })
  if (errors.length) {
    const grunn = errors.map((e) => tekstAv(e.error)).join("; ")
    if (!errors.every((e) => erRegelbrudd(e.error))) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `bestillingen for brettet ${cart_id} ble ikke fullført, og Stripe prøver igjen: ${grunn}`
      )
    }
    logger.warn(`Stripe: bestillingen for brettet ${cart_id} stoppet av reglene i droppet (${pi.id}): ${grunn}`)
    await sendBestillingStoppet(container, cart_id, pi.id)
    return
  }
  logger.info(`Stripe: bestillingen for brettet ${cart_id} er fullført fra hendelsen, ordre ${result.order_id}.`)
}

// Så mange avviste kort én betaling tåler. Uten en grense kan stjålne kort prøves mot den samme betalingen hos Stripe
// uten å spørre oss. Etter grensen kanselleres betalingen, og neste forsøk må gjennom POST /store/brett/:id/betaling,
// som har en grense per avsender og per brett. En kunde som skriver feil noen ganger, merker det ikke: hun får en ny
// betaling når hun trykker igjen.
export const AVVISTE_PER_BETALING = 5

async function avvist(container: MedusaContainer, pi: Stripe.PaymentIntent, konto: string | undefined) {
  if (!konto || !pi.metadata?.cart_id || pi.status !== "requires_payment_method") {
    return
  }
  const forsok = await stripe()
    .charges.list({ payment_intent: pi.id, limit: 100 }, { stripeAccount: konto })
    .autoPagingToArray({ limit: 1000 })
  const avviste = forsok.filter((c) => c.status === "failed").length
  if (avviste < AVVISTE_PER_BETALING) {
    return
  }
  // Kunden kan ha fått godkjent et kort i mellomtiden.
  const na = await stripe().paymentIntents.retrieve(pi.id, {}, { stripeAccount: konto })
  if (na.status !== "requires_payment_method") {
    return
  }
  await stripe().paymentIntents.cancel(pi.id, undefined, { stripeAccount: konto })
  container
    .resolve(ContainerRegistrationKeys.LOGGER)
    .warn(`Stripe: betalingen ${pi.id} for brettet ${pi.metadata.cart_id} er kansellert etter ${avviste} avviste kort.`)
}

export async function taImotStripehendelse(container: MedusaContainer, hendelse: Stripe.Event) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  switch (hendelse.type) {
    case "payment_intent.amount_capturable_updated":
      return reservert(container, hendelse.data.object)
    case "payment_intent.payment_failed":
      return avvist(container, hendelse.data.object, hendelse.account)
    case "account.updated":
      await oppdaterKontostatusWorkflow(container).run({
        input: { stripe_konto: hendelse.account ?? hendelse.data.object.id },
      })
      return
    case "payout.failed":
    case "payout.canceled":
      if (hendelse.account) {
        await nullstillUtbetalingWorkflow(container).run({
          input: { stripe_konto: hendelse.account, utbetaling_id: hendelse.data.object.id },
        })
      }
      return
    case "charge.dispute.created": {
      const tvist = hendelse.data.object
      const ordre = await ordreFor(container, await hentBetaling(tvist.payment_intent, hendelse.account))
      const hva = ordre ? `bestilling nr. ${ordre.nummer} hos ${ordre.merke}` : `betalingen ${String(tvist.payment_intent)}`
      await varsleOmBetaling(container, `stripe-${hendelse.id}`, {
        emne: `Kunden har bestridt betalingen for ${hva}`,
        tekst:
          `Kunden har bestridt ${kroner(tvist.amount)} for ${hva} hos banken sin (grunn: ${tvist.reason}). ` +
          `Beløpet trekkes fra bondens saldo hos Stripe til saken er avgjort. Svar på tvisten i Stripe før fristen.`,
        sti: ordre ? `/orders/${ordre.id}` : "/orders",
      })
      return
    }
    case "refund.failed": {
      const refusjon = hendelse.data.object
      const ordre = await ordreFor(container, await hentBetaling(refusjon.payment_intent, hendelse.account))
      const hva = ordre ? `bestilling nr. ${ordre.nummer} hos ${ordre.merke}` : `betalingen ${String(refusjon.payment_intent)}`
      await varsleOmBetaling(container, `stripe-${hendelse.id}`, {
        emne: `Refusjonen for ${hva} feilet`,
        tekst:
          `Stripe fikk ikke betalt tilbake ${kroner(refusjon.amount)} for ${hva} ` +
          `(grunn: ${refusjon.failure_reason ?? "ukjent"}). Kunden har ikke fått pengene. Se på refusjonen i Stripe.`,
        sti: ordre ? `/orders/${ordre.id}` : "/orders",
      })
      return
    }
    default:
      logger.debug(`Stripe: hendelsen ${hendelse.type} brukes ikke.`)
  }
}

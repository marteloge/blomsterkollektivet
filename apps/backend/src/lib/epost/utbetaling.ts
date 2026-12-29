import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type Stripe from "stripe"
import { fraOre, stripe, stripeErPa, stripeErTest } from "../stripe"
import { tekst } from "../tekster"
import { lesStripeordre, META } from "../utbetaling"
import { butikkLenke, locale, sendEpost } from "../varsel"
import { avsnitt, bunn, dokument, fakta, knapp, kroner, ordretabell, testmerke, tittel, type Sumlinje } from "./oppsett"
import { KOLLEKTIVET } from "./tema"

// E-POSTENE OM UTBETALINGEN, til bonden (docs/epost.md del 3, skissen design/blaatrykk/epost-utbetaling.html):
// «Utbetaling på vei», «Utbetalingen kom ikke fram» og «Du kan nå ta imot betaling». I Blomsterkollektivets
// utseende, på bondens språk, fra «Blomsterkollektivet» med svar til oss. Lyttes på i src/subscribers/utbetaling-*.ts.
// Tallene er Stripes. Det som ikke kan leses fra Stripe, står ikke, i stedet for å bli regnet ut her.

const sti = "/admin/utbetaling"

// «fredag 16. april 2027», i norsk tid.
const dag = (sprak: string, tid: Date) =>
  new Intl.DateTimeFormat(locale(sprak), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Oslo",
  }).format(tid)

const droppene = (sprak: string, navn: string[]) =>
  new Intl.ListFormat(locale(sprak), { type: "conjunction" }).format([...new Set(navn.filter(Boolean))])

export type Utbetalingsordre = { nummer: number; navn: string | null; dropp: string; belop: number; refundert: number }
// Summene for alle ordrene, i kroner. Null når Stripe ikke ga alle tallene, eller de ikke går opp i beløpet.
// andel er det vi beholdt, og andel_tilbake det som gikk tilbake til bonden ved refusjon.
export type Utbetalingssummer = { betalt: number; refundert: number; andel: number; andel_tilbake: number; gebyr: number }

export type Utbetalingsepost = {
  sprak: string
  test: boolean
  belop: number
  siste4: string | null
  ankommer: Date | null
  ordre: Utbetalingsordre[]
  summer: Utbetalingssummer | null
  lenke: string
}

const fordi = (sprak: string) => [tekst(sprak, "epost.utbetaling.fordi")]

export function utbetalingPaVei(e: Utbetalingsepost) {
  const { sprak } = e
  const belop = kroner(sprak, e.belop)
  const antall = e.ordre.length
  const dropp = droppene(sprak, e.ordre.map((o) => o.dropp))
  const emne = `${e.test ? "Test: " : ""}${tekst(sprak, "epost.utbetaling.emne", { belop })}`
  const dato = e.ankommer ? dag(sprak, e.ankommer) : null
  const summer: Sumlinje[] = e.summer
    ? [
        { navn: tekst(sprak, "epost.utbetaling.kundeneBetalte"), belop: kroner(sprak, e.summer.betalt) },
        ...(e.summer.refundert
          ? [{ navn: tekst(sprak, "epost.utbetaling.refusjoner"), belop: kroner(sprak, -e.summer.refundert) }]
          : []),
        { navn: tekst(sprak, "epost.utbetaling.andelen"), belop: kroner(sprak, e.summer.andel ? -e.summer.andel : 0) },
        { navn: tekst(sprak, "epost.utbetaling.gebyr"), belop: kroner(sprak, -e.summer.gebyr) },
      ]
    : []
  const epost = dokument(
    KOLLEKTIVET,
    {
      sprak,
      emne,
      forhandstekst: dato
        ? tekst(sprak, "epost.utbetaling.forhandDato", { antall, dropp, dato })
        : tekst(sprak, "epost.utbetaling.forhand", { antall, dropp }),
    },
    [
      e.test ? testmerke(tekst(sprak, "epost.utbetaling.test")) : null,
      tittel({ overlinje: tekst(sprak, "epost.utbetaling.overlinje", { belop }), tittel: tekst(sprak, "epost.utbetaling.tittel") }),
      avsnitt([tekst(sprak, "epost.utbetaling.tekst", { belop, antall, dropp })]),
      fakta([
        { navn: tekst(sprak, "epost.utbetaling.belop"), verdi: belop },
        ...(e.siste4
          ? [{ navn: tekst(sprak, "epost.utbetaling.konto"), verdi: tekst(sprak, "epost.utbetaling.kontoSlutter", { siste4: e.siste4 }) }]
          : []),
        ...(dato ? [{ navn: tekst(sprak, "epost.utbetaling.ankommer"), verdi: tekst(sprak, "epost.utbetaling.rundt", { dato }) }] : []),
      ]),
      ordretabell({
        tittel: tekst(sprak, "epost.utbetaling.bestillingene"),
        linjer: e.ordre.map((o) => ({
          navn: o.navn
            ? tekst(sprak, "epost.utbetaling.ordreNavn", { nummer: o.nummer, navn: o.navn })
            : tekst(sprak, "epost.utbetaling.ordre", { nummer: o.nummer }),
          detalj: [o.dropp, o.refundert ? tekst(sprak, "epost.utbetaling.refundert", { belop: kroner(sprak, o.refundert) }) : null]
            .filter(Boolean)
            .join(", "),
          belop: kroner(sprak, o.belop),
        })),
        summer,
        total: { navn: tekst(sprak, "epost.utbetaling.utbetalt"), belop },
        merknad: e.summer?.refundert
          ? tekst(sprak, e.summer.andel_tilbake > 0 ? "epost.utbetaling.refusjonMerknad" : "epost.utbetaling.refusjonMerknadUtenAndel")
          : null,
      }),
      knapp({ href: e.lenke, tekst: tekst(sprak, "epost.utbetaling.knapp") }),
      avsnitt([tekst(sprak, dato ? "epost.utbetaling.sjekk" : "epost.utbetaling.sjekkUtenDato")], { liten: true }),
      bunn({ fordi: fordi(sprak), signatur: tekst(sprak, "epost.bunn.signatur") }),
    ]
  )
  return { emne, ...epost }
}

export type Feiletepost = {
  sprak: string
  test: boolean
  belop: number | null
  grunn: string | null
  ordre: number[]
  lenke: string
}

export function utbetalingFeilet(e: Feiletepost) {
  const { sprak } = e
  const belop = e.belop === null ? null : kroner(sprak, e.belop)
  const emne = `${e.test ? "Test: " : ""}${
    belop ? tekst(sprak, "epost.utbetaling.feilet.emne", { belop }) : tekst(sprak, "epost.utbetaling.feilet.emneUtenBelop")
  }`
  const forste = belop
    ? tekst(sprak, "epost.utbetaling.feilet.tekst", { belop })
    : tekst(sprak, "epost.utbetaling.feilet.tekstUtenBelop")
  const epost = dokument(KOLLEKTIVET, { sprak, emne, forhandstekst: forste }, [
    e.test ? testmerke(tekst(sprak, "epost.utbetaling.test")) : null,
    tittel({ tittel: tekst(sprak, "epost.utbetaling.feilet.tittel") }),
    avsnitt([forste, tekst(sprak, "epost.utbetaling.feilet.hva")]),
    fakta([
      ...(e.grunn ? [{ navn: tekst(sprak, "epost.utbetaling.feilet.grunn"), verdi: e.grunn }] : []),
      ...(e.ordre.length
        ? [
            {
              navn: tekst(sprak, "epost.utbetaling.feilet.gjelder"),
              verdi: e.ordre.map((nummer) => tekst(sprak, "epost.utbetaling.ordre", { nummer })).join(", "),
            },
          ]
        : []),
    ]),
    knapp({ href: e.lenke, tekst: tekst(sprak, "epost.utbetaling.feilet.knapp") }),
    bunn({ fordi: fordi(sprak), signatur: tekst(sprak, "epost.bunn.signatur") }),
  ])
  return { emne, ...epost }
}

export function kontoKlar(e: { sprak: string; test: boolean; lenke: string }) {
  const { sprak } = e
  const emne = `${e.test ? "Test: " : ""}${tekst(sprak, "epost.utbetaling.klar.emne")}`
  const forste = tekst(sprak, "epost.utbetaling.klar.tekst")
  const epost = dokument(KOLLEKTIVET, { sprak, emne, forhandstekst: forste }, [
    e.test ? testmerke(tekst(sprak, "epost.utbetaling.test")) : null,
    tittel({ tittel: tekst(sprak, "epost.utbetaling.klar.emne") }),
    avsnitt([forste, tekst(sprak, "epost.utbetaling.klar.utbetales")]),
    knapp({ href: e.lenke, tekst: tekst(sprak, "epost.utbetaling.klar.knapp") }),
    bunn({ fordi: fordi(sprak), signatur: tekst(sprak, "epost.bunn.signatur") }),
  ])
  return { emne, ...epost }
}

// LESINGEN

type Bonden = { id: string; sprak: string; stripe_konto: string | null; til: string[] }

// Bonden får e-posten på adressen på profilen, eller kontoene sine, som de andre beskjedene til henne.
async function lesBonden(container: MedusaContainer, bonde_id: string): Promise<Bonden | null> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "sprak", "epost", "stripe_konto", "customers.email"],
    filters: { id: bonde_id },
  })
  const b = data[0]
  if (!b) {
    return null
  }
  const kontoer = (b.customers ?? []).flatMap((k) => (k?.email ? [k.email] : []))
  return { id: b.id, sprak: b.sprak ?? "nb", stripe_konto: b.stripe_konto ?? null, til: b.epost ? [b.epost] : kontoer }
}

// Utbetalingen hos Stripe: kontonummerets siste fire, når den er på kontoen, beløpet og hva Stripe sa da den feilet.
async function lesPayout(konto: string, id: string) {
  try {
    const p = await stripe().payouts.retrieve(id, { expand: ["destination"] }, { stripeAccount: konto })
    const mal = p.destination && typeof p.destination === "object" ? (p.destination as Stripe.BankAccount) : null
    return {
      siste4: mal?.last4 ?? null,
      ankommer: p.arrival_date ? new Date(p.arrival_date * 1000) : null,
      belop: fraOre(p.amount),
      grunn: p.failure_message ?? null,
    }
  } catch {
    return null
  }
}

// Tallene for én betaling, i øre: kunden betalte, refundert, andelen vår (etter det som gikk tilbake) og Stripes
// gebyr med mva. Null når de ikke kan leses.
async function lesFordeling(konto: string, betaling: string) {
  try {
    const s = stripe()
    const pi = await s.paymentIntents.retrieve(betaling, { expand: ["latest_charge.balance_transaction"] }, { stripeAccount: konto })
    const charge = pi.latest_charge as Stripe.Charge | null
    const bt = charge?.balance_transaction as Stripe.BalanceTransaction | null | undefined
    if (!charge || !bt || typeof bt !== "object") {
      return null
    }
    const sum = (typer: string[]) => bt.fee_details.filter((f) => typer.includes(f.type)).reduce((a, f) => a + f.amount, 0)
    const gebyrId = typeof charge.application_fee === "string" ? charge.application_fee : charge.application_fee?.id
    const tilbake = gebyrId ? (await s.applicationFees.retrieve(gebyrId)).amount_refunded : 0
    return {
      betalt: charge.amount,
      refundert: charge.amount_refunded,
      andel: sum(["application_fee"]) - tilbake,
      andel_tilbake: tilbake,
      gebyr: sum(["stripe_fee", "tax"]),
    }
  } catch {
    return null
  }
}

export async function sendUtbetalingPaVei(
  container: MedusaContainer,
  d: { bonde_id: string; utbetaling_id: string; belop: number; ordre: number[] }
) {
  const bonde = await lesBonden(container, d.bonde_id)
  if (!bonde?.til.length || !bonde.stripe_konto || !stripeErPa()) {
    return
  }
  const konto = bonde.stripe_konto
  const alle = await lesStripeordre(container, bonde.id, konto)
  const valgt = alle.filter((o) => o.metadata[META.id] === d.utbetaling_id || d.ordre.includes(o.nummer))
  const { data: navn } = valgt.length
    ? await container.resolve(ContainerRegistrationKeys.QUERY).graph({
        entity: "order",
        fields: ["id", "shipping_address.first_name", "shipping_address.last_name"],
        filters: { id: valgt.map((o) => o.id) },
      })
    : { data: [] }
  const [payout, fordelinger] = await Promise.all([
    lesPayout(konto, d.utbetaling_id),
    Promise.all(valgt.map((o) => lesFordeling(konto, o.betaling))),
  ])
  const ordre = valgt.map((o, i) => {
    const adresse = navn.find((n) => n.id === o.id)?.shipping_address
    return {
      nummer: o.nummer,
      navn: [adresse?.first_name, adresse?.last_name].filter(Boolean).join(" ") || null,
      dropp: o.dropp,
      belop: fraOre(Number(o.metadata[META.ore] ?? 0)),
      refundert: fraOre(fordelinger[i]?.refundert ?? 0),
    }
  })
  // Summene står bare når alle tallene kom fra Stripe og går opp i det som ble utbetalt.
  const tall = fordelinger.every(Boolean) ? (fordelinger as NonNullable<(typeof fordelinger)[number]>[]) : null
  const ore = (felt: keyof Utbetalingssummer) => (tall ?? []).reduce((a, f) => a + f[felt], 0)
  const gaarOpp = tall && ore("betalt") - ore("refundert") - ore("andel") - ore("gebyr") === Math.round(d.belop * 100)
  const epost = utbetalingPaVei({
    sprak: bonde.sprak,
    test: stripeErTest(),
    belop: d.belop,
    siste4: payout?.siste4 ?? null,
    ankommer: payout?.ankommer ?? null,
    ordre,
    summer: gaarOpp
      ? {
          betalt: fraOre(ore("betalt")),
          refundert: fraOre(ore("refundert")),
          andel: fraOre(ore("andel")),
          andel_tilbake: fraOre(ore("andel_tilbake")),
          gebyr: fraOre(ore("gebyr")),
        }
      : null,
    lenke: butikkLenke(container, sti),
  })
  await sendEpost(container, "utbetaling på vei", { til: bonde.til, ...epost, nokkel: `utbetaling:${d.utbetaling_id}` })
}

export async function sendUtbetalingFeilet(
  container: MedusaContainer,
  d: { bonde_id: string; utbetaling_id: string; ordre: number[] }
) {
  const bonde = await lesBonden(container, d.bonde_id)
  if (!bonde?.til.length) {
    return
  }
  const payout = bonde.stripe_konto && stripeErPa() ? await lesPayout(bonde.stripe_konto, d.utbetaling_id) : null
  const epost = utbetalingFeilet({
    sprak: bonde.sprak,
    test: stripeErTest(),
    belop: payout?.belop ?? null,
    grunn: payout?.grunn ?? null,
    ordre: d.ordre,
    lenke: butikkLenke(container, sti),
  })
  await sendEpost(container, "utbetaling feilet", { til: bonde.til, ...epost, nokkel: `utbetaling-feilet:${d.utbetaling_id}` })
}

export async function sendKontoKlar(container: MedusaContainer, d: { bonde_id: string }) {
  const bonde = await lesBonden(container, d.bonde_id)
  if (!bonde?.til.length) {
    return
  }
  const epost = kontoKlar({ sprak: bonde.sprak, test: stripeErTest(), lenke: butikkLenke(container, sti) })
  await sendEpost(container, "stripe-kontoen er klar", { til: bonde.til, ...epost, nokkel: `konto-klar:${bonde.id}` })
}

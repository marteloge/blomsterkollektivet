import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import Stripe from "stripe"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { VALUTA } from "./butikk"
import { aktivtNiva, andeler, lesAbonnement } from "./niva"
import { BETALINGSSTATUSFELT, eldsteOrdre, statusFor, type Ordrestatus, type Raordre } from "./ordre"
import { STRIPE_BETALING, fraOre, stripe, stripeErPa, stripeErTest } from "./stripe"

// UTBETALING TIL BONDEN (docs/betaling-i-kassen.md, modellen punkt 3). Kunden betaler rett til bondens konto hos Stripe, og
// pengene står der til bestillingen er sendt: utbetalingen er manuell. Her er det som leses og regnes. Arbeidsflytene
// som skriver, ligger i src/workflows/betaling (konto.ts og utbetal.ts).
//
// En ordre er klar til utbetaling når den er sendt (eller betalingen er 85 dager gammel), er betalt gjennom Stripe til
// bondens konto, ikke alt er utbetalt, og pengene er tilgjengelige hos Stripe. Beløpet er det bonden faktisk sitter
// igjen med hos Stripe for ordren, og tallene hentes fra Stripe, de regnes ikke ut her.
//
// Merkingen står i ordrens metadata (META). En kjøring merker ordrene med sin egen nøkkel før den leser tallene hos
// Stripe, så en annen kjøring ser dem som opptatt. Nøkkelen er også Idempotency-Key og metadata.nokkel på
// utbetalingen. Id-en skrives når utbetalingen finnes. Reglene for én kjøring står ved kjorUtbetaling.

export const META = {
  nokkel: "utbetaling_nokkel",
  ore: "utbetaling_ore",
  merket_at: "utbetaling_merket_at",
  id: "utbetaling_id",
  at: "utbetaling_at",
  uten_sending: "utbetaling_uten_sending",
} as const

// Stripe holder pengene høyst 90 dager i Norge med manuell utbetaling. Det som ikke er sendt etter 85, betales ut
// likevel, og administrator får beskjed.
export const UTEN_SENDING_ETTER_DAGER = 85
const DAG = 24 * 60 * 60 * 1000

// Stripes minstebeløp for en utbetaling, i øre (docs.stripe.com/payouts, «Minimum payout amounts»).
// Er summen under, venter den til det er solgt mer.
export const MINSTE_UTBETALING: Record<string, number> = { nok: 2000, sek: 2000, dkk: 2000 }

// Låsen per bonde. Koblingen og utbetalingen har hver sin, så en bonde som trykker «Koble til» ikke venter på jobben.
export const utbetalingslas = (bonde_id: string) => `utbetaling:${bonde_id}`
export const kontolas = (bonde_id: string) => `stripe-konto:${bonde_id}`

// REGNESTYKKET

// Det bonden sitter igjen med for én betaling: nettoen av betalingen (etter Stripes gebyr, mva på det og andelen vår),
// refusjonene (negative tall, slik Stripe fører dem på saldoen), andelen vår som gikk tilbake ved refusjon, og det
// avgjorte tvister har flyttet på saldoen. Alle er tall fra Stripe, i øre.
export function belopForBetaling(tall: { netto: number; refusjoner: number[]; andel_tilbake: number; tvister?: number }) {
  return tall.netto + tall.refusjoner.reduce((sum, r) => sum + r, 0) + tall.andel_tilbake + (tall.tvister ?? 0)
}

export type Kandidat = { id: string; belop: number; betalt_at: Date }

// Ordrene som betales ut i én utbetaling: eldste betaling først, så lenge summen ikke går over det som er
// tilgjengelig på saldoen. En ordre som ikke får plass, venter til neste gang, og de etter den også, så ingen nyere
// ordre går foran en eldre. Null når summen er under minstebeløpet.
export function velgOrdre(kandidater: Kandidat[], tilgjengelig: number, minste: number) {
  const valgt: Kandidat[] = []
  let sum = 0
  for (const k of [...kandidater].sort((a, b) => a.betalt_at.getTime() - b.betalt_at.getTime())) {
    if (k.belop <= 0) {
      continue
    }
    if (sum + k.belop > tilgjengelig) {
      break
    }
    valgt.push(k)
    sum += k.belop
  }
  return sum >= minste && valgt.length ? { ordre: valgt, sum } : null
}

// Om en ordre er klar til utbetaling etter Medusa: sendt, eller betalt for 85 dager siden og ikke refundert.
export function klarEtterMedusa(status: Ordrestatus, betalt_at: Date, na = new Date()) {
  if (status === "refundert") {
    return null
  }
  if (status === "sendt") {
    return "sendt" as const
  }
  return na.getTime() - betalt_at.getTime() >= UTEN_SENDING_ETTER_DAGER * DAG ? ("uten_sending" as const) : null
}

// KONTOEN

// Teksten på kundens kontoutskrift: merket med store bokstaver, uten æ, ø og å og tegnene Stripe ikke tar, høyst 22
// tegn. Null når det blir under 5 tegn (Stripes grense): da lager Stripe teksten selv.
export function kontoutskrift(merke: string) {
  const tekst = merke
    .toUpperCase()
    .replace(/Æ/g, "AE")
    .replace(/[ØÖ]/g, "O")
    .replace(/[ÅÄ]/g, "A")
    .replace(/Ü/g, "U")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z0-9 .,&-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 22)
    .trim()
  return tekst.length >= 5 && /[A-Z]/.test(tekst) ? tekst : null
}

const LANDKODE: Record<string, string> = { NO: "47", SE: "46", DK: "45" }

// Telefonnummeret slik Stripe vil ha det (+4791234567). Null når det ikke ser ut som et nummer: da spør Stripe selv,
// i stedet for å avvise hele kontoen.
export function telefonE164(telefon: string | null | undefined, land: string) {
  const renset = (telefon ?? "").replace(/[\s().-]/g, "")
  if (/^\+\d{8,15}$/.test(renset)) {
    return renset
  }
  if (/^00\d{8,15}$/.test(renset)) {
    return `+${renset.slice(2)}`
  }
  const kode = LANDKODE[land]
  if (!kode) {
    return null
  }
  const nasjonalt = renset.replace(/^0/, "")
  return /^\d{7,10}$/.test(nasjonalt) ? `+${kode}${nasjonalt}` : null
}

// Organisasjonsnummeret slik Stripe vil ha det, når formatet stemmer for landet. Ellers null, så Stripe spør.
export function organisasjonsnummer(orgnr: string | null | undefined, land: string) {
  const siffer = (orgnr ?? "").replace(/\D/g, "")
  if (land === "NO" && siffer.length === 9) {
    return { type: "no_orgnr" as const, value: siffer }
  }
  if (land === "SE" && siffer.length === 10) {
    return { type: "se_orgnr" as const, value: siffer }
  }
  if (land === "DK" && siffer.length === 8) {
    return { type: "dk_cvr" as const, value: siffer }
  }
  return null
}

// Hva Stripe mangler, sortert i deler bonden kjenner igjen. Lagret på bonden som stripe_krav.
export const KRAVDELER = ["person", "foretak", "bank", "legitimasjon", "vilkar", "annet"] as const
export type Kravdel = (typeof KRAVDELER)[number]
export type Stripekrav = {
  // Det hun må fylle ut i Stripes skjema nå.
  deler: Kravdel[]
  // Det Stripe sier er galt (Stripes egen tekst, på engelsk).
  feil: string[]
  // Stripe kontrollerer det hun har sendt inn.
  venter_pa_stripe: boolean
}

export function kravdel(beskrivelse: string): Kravdel {
  if (/terms_of_service|attestation/.test(beskrivelse)) {
    return "vilkar"
  }
  if (/document|verification/.test(beskrivelse)) {
    return "legitimasjon"
  }
  if (/^(external_account|defaults\.payout_methods|bank)/.test(beskrivelse)) {
    return "bank"
  }
  if (/^(representative|identity\.individual|owners|directors|executives|persons|person)/.test(beskrivelse)) {
    return "person"
  }
  if (/^(identity\.(business_details|entity_type)|configuration\.merchant|defaults\.profile|company|business)/.test(beskrivelse)) {
    return "foretak"
  }
  return "annet"
}

type Kravpost = {
  awaiting_action_from: string
  description: string
  errors?: { description: string }[] | null
  minimum_deadline?: { status?: string } | null
}

export function kravFra(poster: Kravpost[] | null | undefined): Stripekrav {
  const naa = (poster ?? []).filter((p) => p.minimum_deadline?.status !== "eventually_due")
  const fraHenne = naa.filter((p) => p.awaiting_action_from === "user")
  return {
    deler: KRAVDELER.filter((del) => fraHenne.some((p) => kravdel(p.description) === del)),
    feil: [...new Set(naa.flatMap((p) => (p.errors ?? []).map((e) => e.description)))].slice(0, 5),
    venter_pa_stripe: naa.some((p) => p.awaiting_action_from === "stripe"),
  }
}

// Det som lagres på bonden fra kontoen hos Stripe (oppdaterKontostatusWorkflow). Kontoen er klar for kort og
// utbetaling bare når utbetalingen er bekreftet manuell. Ellers ville Stripe betale ut av seg selv hver dag, før
// pakkene er sendt, og kassen tar bare imot kort når betaling_klar er sann.
export function kontoStatus(konto: Pick<Stripe.V2.Core.Account, "configuration" | "requirements">, manuell: boolean) {
  const kap = konto.configuration?.merchant?.capabilities
  return {
    betaling_klar: manuell && kap?.card_payments?.status === "active",
    utbetaling_klar: manuell && kap?.stripe_balance?.payouts?.status === "active",
    stripe_krav: kravFra(konto.requirements?.entries),
  }
}

export const KONTOSTATUSER = ["ikke_koblet", "pabegynt", "venter", "klar"] as const
export type Kontostatus = (typeof KONTOSTATUSER)[number]

// Tilstanden siden /admin/utbetaling viser. Klar er når kontoen både kan ta imot kort og få utbetalt.
export function kontostatus(bonde: {
  stripe_konto: string | null
  betaling_klar: boolean
  utbetaling_klar: boolean
  stripe_krav: unknown
}): Kontostatus {
  if (!bonde.stripe_konto) {
    return "ikke_koblet"
  }
  if (bonde.betaling_klar && bonde.utbetaling_klar) {
    return "klar"
  }
  const krav = bonde.stripe_krav as Stripekrav | null
  return krav?.deler?.length || !krav ? "pabegynt" : "venter"
}

// LESING FRA MEDUSA

const ORDREFELT = [
  "id", "display_id", "created_at", "status", "metadata",
  "fulfillments.id", "fulfillments.shipped_at", "fulfillments.canceled_at",
  ...BETALINGSSTATUSFELT,
  "payment_collections.payments.id", "payment_collections.payments.provider_id",
  "payment_collections.payments.data", "payment_collections.payments.created_at",
  "payment_collections.payments.captured_at", "payment_collections.payments.canceled_at",
]

type Betaling = {
  provider_id?: string | null
  data?: Record<string, unknown> | null
  created_at?: Date | string | null
  captured_at?: Date | string | null
  canceled_at?: Date | string | null
}

export type Utbetalingsordre = {
  id: string
  nummer: number
  status: Ordrestatus
  metadata: Record<string, unknown>
  // Betalingen hos Stripe (avtalen med kassen: data.id og data.konto) og når den ble trukket.
  betaling: string
  betalt_at: Date
  // Navnet på droppet, for siden til bonden.
  dropp: string
}

// Ordrene i bondens dropp som er betalt med kort til denne kontoen og trukket, de siste 13 månedene.
export async function lesStripeordre(container: MedusaContainer, bonde_id: string, konto: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "bonde",
    fields: ["dropps.navn", "dropps.orders.id"],
    filters: { id: bonde_id },
  })
  const droppFor = new Map(
    (data[0]?.dropps ?? []).flatMap((d) => (d?.orders ?? []).flatMap((o) => (o ? [[o.id, d!.navn] as const] : [])))
  )
  const ider = [...droppFor.keys()]
  if (!ider.length) {
    return []
  }
  const { data: ordrer } = await query.graph({
    entity: "order",
    fields: ORDREFELT,
    filters: { id: ider, created_at: { $gte: eldsteOrdre() } },
  })
  return (ordrer as Raordre[]).flatMap((o): Utbetalingsordre[] => {
    const betalinger = ((o.payment_collections ?? []) as ({ payments?: (Betaling | null)[] | null } | null)[]).flatMap(
      (pc) => (pc?.payments ?? []).flatMap((p) => (p ? [p] : []))
    )
    const betaling = betalinger.find(
      (p) =>
        p.provider_id === STRIPE_BETALING &&
        !p.canceled_at &&
        p.captured_at &&
        p.data?.konto === konto &&
        typeof p.data?.id === "string"
    )
    if (!betaling) {
      return []
    }
    return [
      {
        id: o.id,
        nummer: Number(o.display_id),
        status: statusFor(o),
        metadata: (o.metadata ?? {}) as Record<string, unknown>,
        betaling: betaling.data!.id as string,
        betalt_at: new Date((betaling.captured_at ?? betaling.created_at) as string),
        dropp: droppFor.get(o.id) ?? "",
      },
    ]
  })
}

// Skriver felt i metadata på ordrene. Metadataen leses på nytt rett før, så det andre har skrevet imens, står.
// Medusa fletter metadata inn i det som står (mergeObjectProperties), så et felt tas ikke bort: det settes til null,
// og null leses som at feltet ikke finnes.
export async function skrivMerking(container: MedusaContainer, felt: Map<string, Record<string, unknown>>) {
  if (!felt.size) {
    return
  }
  const ordre = container.resolve(Modules.ORDER)
  const na = await ordre.listOrders({ id: [...felt.keys()] }, { select: ["id", "metadata"] })
  await ordre.updateOrders(na.map((o) => ({ id: o.id, metadata: { ...(o.metadata ?? {}), ...felt.get(o.id) } })))
}

// Fjerner hele merkingen, så ordren kan betales ut på nytt.
export const UTEN_MERKING = Object.fromEntries(Object.values(META).map((n) => [n, null])) as Record<string, null>

// LESING FRA STRIPE

export type Stripetall = {
  // Pengene er tilgjengelige hos Stripe (balance_transaction.status = available), og ingen tvist pågår.
  klar: boolean
  // Kunden har vunnet en tvist: pengene er borte, og ordren betales aldri ut.
  tapt: boolean
  belop: number
  valuta: string
}

// Tvistene på en betaling, med summen av det de har flyttet på bondens saldo (balance_transactions, i øre).
export type Tvist = { status: string; netto: number }

// Avgjorte tvister. Alt annet (needs_response, under_review, warning_needs_response, warning_under_review) pågår.
// «warning_closed» og «prevented» var forespørsler som aldri ble en tvist.
const AVGJORT = ["won", "lost", "warning_closed", "prevented"]

// En tvist som pågår, holder ordren. En tapt tvist gjør at den aldri betales ut. En vunnet tvist gir pengene tilbake,
// og det Stripe har flyttet frem og tilbake (beløpet, og gebyret om det ikke kom tilbake), er med i beløpet. Stripe
// lar charge.disputed stå sann også etter at tvisten er avgjort, så det er statusen som avgjør.
export function vurderTvister(tvister: Tvist[]) {
  return {
    pagar: tvister.some((t) => !AVGJORT.includes(t.status)),
    tapt: tvister.some((t) => t.status === "lost"),
    netto: tvister.reduce((sum, t) => sum + t.netto, 0),
  }
}

// Et kall mot Stripe venter høyst så lenge, så en kjøring aldri varer lenger enn låsen (kjorUtbetaling).
export const STRIPE_TIDSFRIST_MS = 20_000

// Tallene for én betaling på bondens konto: nettoen, refusjonene, andelen vår som gikk tilbake, og tvistene.
export async function lesStripetall(konto: string, betaling: string): Promise<Stripetall> {
  const s = stripe()
  const valg = { stripeAccount: konto, timeout: STRIPE_TIDSFRIST_MS }
  const pi = await s.paymentIntents.retrieve(betaling, { expand: ["latest_charge.balance_transaction"] }, valg)
  const charge = pi.latest_charge as Stripe.Charge | null
  const bt = charge?.balance_transaction as Stripe.BalanceTransaction | null | undefined
  if (pi.status !== "succeeded" || !charge || !bt || typeof bt !== "object") {
    return { klar: false, tapt: false, belop: 0, valuta: pi.currency }
  }
  const tvister: Tvist[] = []
  if (charge.disputed) {
    for await (const d of s.disputes.list({ charge: charge.id, limit: 100 }, valg)) {
      tvister.push({ status: d.status, netto: d.balance_transactions.reduce((sum, t) => sum + t.net, 0) })
    }
  }
  const tvist = vurderTvister(tvister)
  if (tvist.tapt) {
    return { klar: false, tapt: true, belop: 0, valuta: bt.currency }
  }
  const refusjoner: number[] = []
  let refusjonUtenTall = false
  for await (const r of s.refunds.list({ payment_intent: betaling, limit: 100, expand: ["data.balance_transaction"] }, valg)) {
    if (r.status === "failed" || r.status === "canceled") {
      continue
    }
    const rbt = r.balance_transaction as Stripe.BalanceTransaction | null
    if (rbt && typeof rbt === "object") {
      refusjoner.push(rbt.net)
    } else {
      refusjonUtenTall = true
    }
  }
  // Andelen vår ligger på plattformkontoen. Det som er refundert av den, gikk tilbake til bonden.
  const gebyr = typeof charge.application_fee === "string" ? charge.application_fee : charge.application_fee?.id
  const andel_tilbake = gebyr
    ? (await s.applicationFees.retrieve(gebyr, {}, { timeout: STRIPE_TIDSFRIST_MS })).amount_refunded
    : 0
  return {
    // charge.disputed uten tvister i listen holder også ordren.
    klar: bt.status === "available" && !tvist.pagar && (!charge.disputed || tvister.length > 0) && !refusjonUtenTall,
    tapt: false,
    belop: belopForBetaling({ netto: bt.net, refusjoner, andel_tilbake, tvister: tvist.netto }),
    valuta: bt.currency,
  }
}

export async function lesTilgjengelig(konto: string, valuta = VALUTA) {
  const saldo = await stripe().balance.retrieve({}, { stripeAccount: konto })
  return saldo.available.find((b) => b.currency === valuta)?.amount ?? 0
}

// Utbetalingen med denne nøkkelen i metadata, eller null. Bare utbetalinger laget etter at ordrene ble merket
// (med en time å gå på), så listen er kort.
export async function finnUtbetaling(konto: string, nokkel: string, merket_at: Date) {
  const fra = Math.floor(merket_at.getTime() / 1000) - 3600
  for await (const p of stripe().payouts.list({ limit: 100, created: { gte: fra } }, { stripeAccount: konto })) {
    if (p.metadata?.nokkel === nokkel) {
      return p
    }
  }
  return null
}

// EN KJØRING (src/workflows/betaling/utbetal.ts holder låsen per bonde og gir den det den trenger).
//
// Låsen per bonde varer LAS_LEVETID_MS. En kjøring holder seg godt innenfor den, uansett hvor mange ordre som venter:
// - Den tar høyst MAKS_ORDRE_PER_KJORING ordre, de eldste først. Resten tas neste gang.
// - Den slutter å lese tall hos Stripe etter LESETID_MS, og lager ingen utbetaling etter SISTE_UTBETALING_MS. Hvert kall
//   mot Stripe venter høyst STRIPE_TIDSFRIST_MS (med Stripes to nye forsøk). Det som ikke ble lest, frigis.
// Ordrene merkes med kjøringens nøkkel før tallene leses, og bare ordre uten merking tas. Etterpå leses merkingen på
// nytt, og kjøringen bruker bare de ordrene som har dens egen nøkkel. Merking fjernes bare der nøkkelen er kjøringens
// egen, aldri en annen utbetalings. Slik betales ingen ordre ut to ganger, heller ikke hvis to kjøringer skulle
// overlappe.
//
// En ordre med nøkkel og uten id er en kjøring som stoppet midt i. Når merkingen er eldre enn låsens levetid, er den
// kjøringen ferdig for godt: finnes utbetalingen hos Stripe, skrives id-en, og ellers fjernes merkingen. Yngre merking
// er en kjøring som kan holde på, og den røres ikke.

export const LAS_LEVETID_MS = 15 * 60_000
export const MAKS_ORDRE_PER_KJORING = 100
const LESETID_MS = 3 * 60_000
const SISTE_UTBETALING_MS = 10 * 60_000

// En ordre der kunden vant tvisten, får dette feltet (tidspunktet), og leses aldri igjen.
export const TAPT_TVIST = "utbetaling_tvist_tapt"

export type Utbetalingssvar = {
  utbetaling: { id: string; belop: number } | null
  // Utbetalinger som var avbrutt og nå er skrevet på ordrene.
  fullfort: string[]
  ordre: number[]
  uten_sending: number[]
  grunn: "utbetalt" | "ingen_konto" | "ikke_klar" | "ingenting" | "under_minstebelop" | "tid"
}

export const utbetalingssvar = (grunn: Utbetalingssvar["grunn"], resten: Partial<Utbetalingssvar> = {}): Utbetalingssvar => ({
  utbetaling: null,
  fullfort: [],
  ordre: [],
  uten_sending: [],
  grunn,
  ...resten,
})

type Felt = Map<string, Record<string, unknown>>

// Det en kjøring trenger fra Medusa og Stripe. Arbeidsflyten gir de ekte, enhetstestene gir sine egne.
export type Utbetalingskjoring = {
  // Kontoen kan få utbetalt (utbetaling_klar).
  klar: boolean
  na: () => number
  nyNokkel: () => string
  lesOrdre: () => Promise<Utbetalingsordre[]>
  // Metadataen slik den står nå.
  lesMetadata: (ider: string[]) => Promise<Felt>
  // Fletter feltene inn i metadataen (skrivMerking).
  skriv: (felt: Felt) => Promise<void>
  lesTall: (betaling: string) => Promise<Stripetall>
  tilgjengelig: () => Promise<number>
  finnUtbetaling: (nokkel: string, merket_at: Date) => Promise<{ id: string; created: number } | null>
  lagUtbetaling: (inn: { belop: number; nokkel: string; ordre: number[] }) => Promise<{ id: string; amount: number }>
}

// Stripe sa nei (for lite på saldoen, kontoen er stengt): da finnes ingen utbetaling. Nettet eller en feil hos Stripe
// gir ikke noe sikkert svar, og da kan den finnes.
export const sikkertAvvist = (e: unknown) =>
  e instanceof Stripe.errors.StripeError &&
  !(e instanceof Stripe.errors.StripeConnectionError || e instanceof Stripe.errors.StripeAPIError)

// Fjerner merkingen på ordrene som fortsatt har denne nøkkelen. En annen nøkkel røres ikke.
async function frigi(k: Utbetalingskjoring, ider: string[], nokkel: string) {
  if (!ider.length) {
    return new Set<string>()
  }
  const na = await k.lesMetadata(ider)
  const egne = ider.filter((id) => na.get(id)?.[META.nokkel] === nokkel)
  await k.skriv(new Map(egne.map((id) => [id, UTEN_MERKING])))
  return new Set(egne)
}

// Merker ordrene som ikke er merket, og gir dem som etterpå har kjøringens nøkkel.
async function merk(k: Utbetalingskjoring, ider: string[], nokkel: string, merket_at: string) {
  const for_ = await k.lesMetadata(ider)
  const ledige = ider.filter((id) => !tekstfelt(for_.get(id)?.[META.nokkel]))
  await k.skriv(new Map(ledige.map((id) => [id, { ...UTEN_MERKING, [META.nokkel]: nokkel, [META.merket_at]: merket_at }])))
  const etter = await k.lesMetadata(ledige)
  return new Set(ledige.filter((id) => etter.get(id)?.[META.nokkel] === nokkel))
}

// Kjøringer som stoppet midt i, og som er ferdige for godt (merkingen er eldre enn låsens levetid).
async function fullforAvbrutte(k: Utbetalingskjoring, ordre: Utbetalingsordre[], start: number) {
  const avbrutt = new Map<string, Utbetalingsordre[]>()
  for (const o of ordre) {
    const nokkel = tekstfelt(o.metadata[META.nokkel])
    const merket_at = new Date(tekstfelt(o.metadata[META.merket_at]) ?? 0).getTime()
    if (nokkel && !tekstfelt(o.metadata[META.id]) && start - merket_at > LAS_LEVETID_MS) {
      avbrutt.set(nokkel, [...(avbrutt.get(nokkel) ?? []), o])
    }
  }
  const fullfort: string[] = []
  const uten_sending: number[] = []
  for (const [nokkel, deler] of avbrutt) {
    const ider = deler.map((o) => o.id)
    const utbetaling = await k.finnUtbetaling(nokkel, new Date(tekstfelt(deler[0].metadata[META.merket_at]) ?? 0))
    if (!utbetaling) {
      // Fri igjen, og med i denne kjøringen.
      const frie = await frigi(k, ider, nokkel)
      deler.filter((o) => frie.has(o.id)).forEach((o) => Object.assign(o.metadata, UTEN_MERKING))
      continue
    }
    const felt = { [META.id]: utbetaling.id, [META.at]: new Date(utbetaling.created * 1000).toISOString() }
    await k.skriv(new Map(ider.map((id) => [id, felt])))
    deler.forEach((o) => Object.assign(o.metadata, felt))
    fullfort.push(utbetaling.id)
    uten_sending.push(...deler.filter((o) => o.metadata[META.uten_sending] === true).map((o) => o.nummer))
  }
  return { fullfort, uten_sending }
}

export async function kjorUtbetaling(k: Utbetalingskjoring): Promise<Utbetalingssvar> {
  const start = k.na()
  const brukt = () => k.na() - start
  const ordre = await k.lesOrdre()
  const avbrutt = await fullforAvbrutte(k, ordre, start)
  if (!k.klar) {
    return utbetalingssvar("ikke_klar", avbrutt)
  }

  const hvorfor = new Map<string, "sendt" | "uten_sending">()
  for (const o of ordre) {
    const klar = !tekstfelt(o.metadata[META.nokkel]) && !o.metadata[TAPT_TVIST] && klarEtterMedusa(o.status, o.betalt_at, new Date(start))
    if (klar) {
      hvorfor.set(o.id, klar)
    }
  }
  const aktuelle = ordre
    .filter((o) => hvorfor.has(o.id))
    .sort((a, b) => a.betalt_at.getTime() - b.betalt_at.getTime())
    .slice(0, MAKS_ORDRE_PER_KJORING)
  if (!aktuelle.length) {
    return utbetalingssvar("ingenting", avbrutt)
  }

  const nokkel = k.nyNokkel()
  const egne = await merk(k, aktuelle.map((o) => o.id), nokkel, new Date(start).toISOString())
  const nummer = new Map(ordre.map((o) => [o.id, o.nummer]))
  let laget: { id: string; amount: number } | null = null
  let forsokt = false
  let valgt: Kandidat[] = []
  try {
    const kandidater: Kandidat[] = []
    const tapte: string[] = []
    for (const o of aktuelle.filter((o) => egne.has(o.id))) {
      if (brukt() > LESETID_MS) {
        break
      }
      const tall = await k.lesTall(o.betaling)
      if (tall.tapt) {
        tapte.push(o.id)
      } else if (tall.klar && tall.valuta === VALUTA) {
        kandidater.push({ id: o.id, belop: tall.belop, betalt_at: o.betalt_at })
      }
    }
    valgt = (velgOrdre(kandidater, await k.tilgjengelig(), MINSTE_UTBETALING[VALUTA] ?? 0)?.ordre ?? [])
    const valgte = new Set(valgt.map((v) => v.id))
    await frigi(k, [...egne].filter((id) => !valgte.has(id)), nokkel)
    if (tapte.length) {
      await k.skriv(new Map(tapte.map((id) => [id, { [TAPT_TVIST]: new Date(start).toISOString() }])))
    }
    if (!valgt.length) {
      return utbetalingssvar(kandidater.length ? "under_minstebelop" : "ingenting", avbrutt)
    }
    if (brukt() > SISTE_UTBETALING_MS) {
      await frigi(k, [...valgte], nokkel)
      return utbetalingssvar("tid", avbrutt)
    }
    await k.skriv(
      new Map(
        valgt.map((v) => [v.id, { [META.ore]: v.belop, [META.uten_sending]: hvorfor.get(v.id) === "uten_sending" }])
      )
    )
    forsokt = true
    laget = await k.lagUtbetaling({
      belop: valgt.reduce((sum, v) => sum + v.belop, 0),
      nokkel,
      ordre: valgt.map((v) => nummer.get(v.id)!),
    })
    await k.skriv(new Map(valgt.map((v) => [v.id, { [META.id]: laget!.id, [META.at]: new Date(k.na()).toISOString() }])))
  } catch (e) {
    // Før utbetalingen ble forsøkt, eller når Stripe sikkert sa nei til den, er ingenting utbetalt, og ordrene med
    // kjøringens nøkkel frigis. Ellers kan utbetalingen finnes: da står merkingen til den er gammel nok til å slås opp.
    if (!laget && (!forsokt || sikkertAvvist(e))) {
      await frigi(k, [...egne], nokkel)
    }
    throw e
  }
  return utbetalingssvar("utbetalt", {
    utbetaling: { id: laget.id, belop: fraOre(laget.amount) },
    fullfort: avbrutt.fullfort,
    ordre: valgt.map((v) => nummer.get(v.id)!),
    uten_sending: [
      ...avbrutt.uten_sending,
      ...valgt.filter((v) => hvorfor.get(v.id) === "uten_sending").map((v) => nummer.get(v.id)!),
    ],
  })
}

// SIDEN FOR BONDEN

// Hvor mange bestillinger i hvert dropp, flest først: «6 bestillinger i Scoop».
const perDropp = (ordre: Utbetalingsordre[]) => {
  const antall = new Map<string, number>()
  ordre.forEach((o) => antall.set(o.dropp, (antall.get(o.dropp) ?? 0) + 1))
  return [...antall].map(([dropp, n]) => ({ dropp, antall: n })).sort((a, b) => b.antall - a.antall)
}

export type Saldo = {
  valuta: string
  // Det som står på kontoen hos Stripe og holdes til pakkene er sendt: tilgjengelig og på vei inn. Med bestillingene
  // som ikke er merket sendt, per dropp.
  holdes: number
  holdes_ordre: { dropp: string; antall: number }[]
  // Utbetalinger som er laget og ikke kommet fram.
  pa_vei: number
  utbetalt_i_ar: { belop: number; antall: number }
  // De fire siste sifrene i kontonummeret utbetalingene går til.
  konto_siste: string | null
  utbetalinger: {
    id: string
    belop: number
    dato: string
    status: string
    ordre: { dropp: string; antall: number }[]
  }[]
}

const SISTE_UTBETALINGER = 5

async function lesSaldo(konto: string, ordre: Utbetalingsordre[]): Promise<Saldo> {
  const s = stripe()
  const aar = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Oslo" }).slice(0, 4)
  // 1. januar klokka 00 i Norden. Det er vintertid, så forskjellen er alltid én time.
  const nyttaar = Math.floor(new Date(`${aar}-01-01T00:00:00+01:00`).getTime() / 1000)
  const [saldo, siste, bank] = await Promise.all([
    s.balance.retrieve({}, { stripeAccount: konto }),
    s.payouts.list({ limit: SISTE_UTBETALINGER }, { stripeAccount: konto }),
    s.accounts.listExternalAccounts(konto, { object: "bank_account", limit: 1 }),
  ])
  let pa_vei = 0
  const utbetalt_i_ar = { belop: 0, antall: 0 }
  for await (const p of s.payouts.list({ limit: 100, created: { gte: nyttaar } }, { stripeAccount: konto })) {
    if (p.currency !== VALUTA) {
      continue
    }
    if (p.status === "pending" || p.status === "in_transit") {
      pa_vei += p.amount
    }
    if (p.status === "paid") {
      utbetalt_i_ar.belop += p.amount
      utbetalt_i_ar.antall++
    }
  }
  const sum = (liste: { amount: number; currency: string }[]) =>
    liste.filter((b) => b.currency === VALUTA).reduce((t, b) => t + b.amount, 0)
  const konto_siste = (bank.data[0] as Stripe.BankAccount | undefined)?.last4 ?? null
  return {
    valuta: VALUTA,
    holdes: fraOre(sum(saldo.available) + sum(saldo.pending)),
    holdes_ordre: perDropp(
      ordre.filter((o) => !tekstfelt(o.metadata[META.id]) && o.status !== "sendt" && o.status !== "refundert")
    ),
    pa_vei: fraOre(pa_vei),
    utbetalt_i_ar: { belop: fraOre(utbetalt_i_ar.belop), antall: utbetalt_i_ar.antall },
    konto_siste,
    utbetalinger: siste.data.map((p) => ({
      id: p.id,
      belop: fraOre(p.amount),
      dato: new Date(p.arrival_date * 1000).toISOString(),
      status: p.status,
      ordre: perDropp(ordre.filter((o) => o.metadata[META.id] === p.id)),
    })),
  }
}

// Et felt i metadata som tekst, eller null (et fjernet felt er null, se skrivMerking).
export const tekstfelt = (verdi: unknown) => (typeof verdi === "string" && verdi ? verdi : null)

// Det siden /admin/utbetaling viser: om Stripe er slått på og i testmodus, tilstanden til kontoen, hva Stripe mangler,
// saldoen og utbetalingene når kontoen er klar, og andelen vår for nivået hennes (regnestykket).
// Svarer ikke Stripe, vises det som er lagret på bonden, uten saldo.
export async function lesUtbetaling(container: MedusaContainer, bonde_id: string, stripe_svarte: boolean) {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const [bonde, abonnement] = await Promise.all([
    bonder.retrieveBonde(bonde_id, { select: ["stripe_konto", "betaling_klar", "utbetaling_klar", "stripe_krav"] }),
    lesAbonnement(container, bonde_id),
  ])
  const status = kontostatus(bonde)
  let saldo: Saldo | null = null
  if (stripeErPa() && stripe_svarte && status === "klar" && bonde.stripe_konto) {
    try {
      saldo = await lesSaldo(bonde.stripe_konto, await lesStripeordre(container, bonde_id, bonde.stripe_konto))
    } catch (e) {
      container.resolve(ContainerRegistrationKeys.LOGGER).error(`Stripe: saldoen til ${bonde_id}: ${(e as Error).message}`)
      stripe_svarte = false
    }
  }
  return {
    stripe: { pa: stripeErPa(), test: stripeErTest() },
    status,
    krav: status === "klar" ? null : ((bonde.stripe_krav as Stripekrav | null) ?? null),
    saldo,
    stripe_svarte,
    niva: aktivtNiva(abonnement),
    andel_dropp: andeler(abonnement).andel_dropp,
    uten_andel: !!abonnement?.uten_andel,
  }
}

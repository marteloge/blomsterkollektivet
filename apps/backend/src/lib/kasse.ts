import { randomBytes, timingSafeEqual } from "node:crypto"
import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError, Modules } from "@medusajs/framework/utils"
import { DROPP_MODULE } from "../modules/dropp"
import { type Brettgrunnlag, kontrollerBrett, kontrollerForKjop, lesBrettgrunnlag, lesIgjen, pluggerPerSort } from "./brett"
import { erHentestedetsAdresse, gyldigHentested, type Hentested, hentestedIdFra, lesAktiveHentesteder } from "./hentested"
import { andeler, lesAbonnement } from "./niva"
import { tilleggTil } from "./ordre"
import { gyldigKode, rabattPerKode } from "./rabattkode"
import { STRIPE_BETALING, stripe, tilOre } from "./stripe"
import { type Del, feil, feilAv } from "./tekster"
import { type Adresse, kontrollerEnBestilling, lesKundeordreMedId, tilAdresse } from "./tillegg"

// KASSEN: reglene som gjelder når et brett skal bli en ordre. Se docs/kasse.md.
// Kontrollene kjøres to ganger: når kunden lagrer navn og adresse (src/workflows/kasse/forbered-kasse.ts), og helt til
// slutt, inne i Medusas egen fullføring av handlekurven, mens den er låst (src/workflows/hooks/kontroller-brett.ts).
// Den siste gjelder også for handlekurver som fullføres gjennom Medusas vanlige ruter.

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

// Medusas innebygde betaling. Den godkjenner alt uten at noen betaler, så den er bare til å prøve butikken.
export const MANUELL_BETALING = "pp_system_default"

// Fraktselskapet bak fraktmåtene. Bonden sender selv, så Medusas manuelle leverandør er riktig: den gjør ingenting
// annet enn å registrere forsendelsen.
export const FRAKTLEVERANDOR = "manual_manual"

// Feil som kommer av reglene (utsolgt, stengt, feil sum, feil rabatt, ukjent brett), skrevet for kunden med feil(...).
// Alt annet er forbigående: låsen kom ikke, Stripe eller databasen svarte ikke. Da står en reservasjon hos Stripe, og
// hendelsen fra Stripe svares med en feil, så den kommer på nytt (src/workflows/kasse/stripe-hendelse.ts).
// Feilene fra en arbeidsflyt er kopier av feilen, med type, så typen leses av et vanlig objekt.
const REGELFEIL: string[] = [
  MedusaError.Types.NOT_ALLOWED,
  MedusaError.Types.NOT_FOUND,
  MedusaError.Types.INVALID_DATA,
  MedusaError.Types.CONFLICT,
  MedusaError.Types.DUPLICATE_ERROR,
]
export const erRegelbrudd = (e: unknown) =>
  !!e && typeof e === "object" && "type" in e && typeof e.type === "string" && REGELFEIL.includes(e.type)

// Den manuelle betalingen er bare lov når BETALING_MANUELL=1 er satt for backend. Uten den nekter backend å gjøre en
// handlekurv betalt med den til en ordre, uansett hva butikken sender.
export const manuellBetalingTillatt = (env: NodeJS.ProcessEnv = process.env) => env.BETALING_MANUELL === "1"

export function kontrollerBetalingsmater(leverandorer: string[], env: NodeJS.ProcessEnv = process.env) {
  if (leverandorer.includes(MANUELL_BETALING) && !manuellBetalingTillatt(env)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.manuellBetaling")
  }
}

// Lageret: pluggene i pakkene regnes med, for en pakke trekker fra de samme pluggene som sortene.
// igjen er det som er ledig når andres ordre er trukket fra. Brettets egne plugger er ikke reservert før det er kjøpt.
export function kontrollerLager(g: Brettgrunnlag, igjen: Map<string, number>) {
  for (const [sort_id, antall] of pluggerPerSort(g.linjer)) {
    const finnes = igjen.get(sort_id) ?? 0
    if (antall > finnes) {
      const navn = g.dropp.varer.find((v) => v.id === sort_id)?.navn ?? sort_id
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.bareIgjen", { antall: finnes, vare: navn })
    }
  }
}

export type Fraktmetode = { shipping_option_id: string | null; belop: number; hentested_id?: string | null }
export type Fraktmate = { id: string; dropp_id: string | null; tillegg: boolean; henting?: boolean }

// Det kontrollen av henting trenger: adressen på brettet, de aktive hentestedene i droppet, og for et tillegg
// hentestedet bestillingen det legges til på har (null når den sendes).
export type Hentegrunnlag = {
  adresse: Pick<Adresse, "address_1" | "postal_code" | "city"> | null
  hentesteder: Hentested[]
  bestillingens: string | null
}

const UTEN_HENTING: Hentegrunnlag = { adresse: null, hentesteder: [], bestillingens: null }

// Fraktmåten på brettet må være droppets egen, til droppets pris. Ellers kunne en kunde lagt på en billigere
// fraktmåte fra et annet dropp gjennom Medusas vanlige ruter. Et tillegg til en bestilling har droppets fraktmåte for
// tillegg, til 0 kr. Et vanlig brett kan ikke ha den.
//
// Henting koster 0 kr, og godtas bare med et aktivt hentested i dette droppet, og med hentestedets adresse på
// brettet. Da kommer pakken bare til stedet, aldri hjem til kunden. Et brett som sendes, kan ikke ha et hentested på
// fraktlinjen, for da ville bonden på stedet sett navnet og telefonen. Et tillegg har samme hentested som
// bestillingen, eller ingen når den sendes. Alt i data kan klienten skrive gjennom Medusas ruter, så ingenting der
// godtas uten at det stemmer med det vi har.
export function kontrollerFrakt(
  g: Pick<Brettgrunnlag, "dropp" | "tillegg_til">,
  metoder: Fraktmetode[],
  fraktmater: Fraktmate[],
  henting: Hentegrunnlag = UTEN_HENTING
) {
  const metode = metoder[0]
  const fraktmate = metode && fraktmater.find((f) => f.id === metode.shipping_option_id)
  const tillegg = !!g.tillegg_til
  const sted = metode?.hentested_id ?? null
  if (
    metoder.length !== 1 ||
    !fraktmate ||
    fraktmate.dropp_id !== g.dropp.id ||
    fraktmate.tillegg !== tillegg ||
    (tillegg && (!!fraktmate.henting || metode.belop !== 0 || sted !== henting.bestillingens))
  ) {
    throw feil(MedusaError.Types.NOT_ALLOWED, tillegg ? "feil.kasse.tilleggFrakt" : "feil.kasse.frakt")
  }
  if (tillegg) {
    return
  }
  if (!fraktmate.henting) {
    if (metode.belop !== g.dropp.frakt || sted) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.frakt")
    }
    return
  }
  const hentested = gyldigHentested(henting.hentesteder, g.dropp.id, sted)
  if (metode.belop !== 0 || !hentested || !erHentestedetsAdresse(henting.adresse, hentested)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.henting")
  }
}

// Navnet, adressen og telefonen på brettet må holde de samme grensene som skjemaet i kassen (leveringSkjema i
// src/workflows/kasse/skjema.ts). Medusas egne ruter kan skrive adressen på en handlekurv, og det som står der, går
// til bonden, til bonden på hentestedet, til Stripe og på kvitteringen.
export function kontrollerAdresse(a: Adresse) {
  const lengde = (t: string, maks: number) => t.length > 0 && t.length <= maks
  const regler: [boolean, Del][] = [
    [lengde(a.first_name, 100), { nokkel: "skjema.kasse.fornavn" }],
    [lengde(a.last_name, 100), { nokkel: "skjema.kasse.etternavn" }],
    [lengde(a.address_1, 200), { nokkel: "skjema.kasse.adresse" }],
    [/^\d{4}$/.test(a.postal_code), { nokkel: "skjema.kasse.postnummer" }],
    [lengde(a.city, 100), { nokkel: "skjema.kasse.poststed" }],
    [!a.phone || /^\+?[0-9 ]{8,20}$/.test(a.phone), { nokkel: "skjema.kasse.telefon" }],
  ]
  const mangler = regler.flatMap(([ok, del]) => (ok ? [] : [del]))
  if (mangler.length) {
    throw feilAv(MedusaError.Types.INVALID_DATA, mangler)
  }
}

type Kurv = {
  ferdig: boolean
  tom: boolean
  leverandorer: string[]
  // data på kortbetalingen (pp_bk-stripe_kort), når kunden betaler med kort.
  kort: Record<string, unknown> | null
  metoder: Fraktmetode[]
  epost: string | null
  // Kontoen brettet hører til. Null for et brett uten konto.
  kunde_id: string | null
  adresse: Adresse
}

async function lesKurv(container: MedusaContainer, cart_id: string): Promise<Kurv | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: [
      "id", "completed_at", "items.id", "email", "customer_id", "customer.has_account",
      "payment_collection.payment_sessions.provider_id", "payment_collection.payment_sessions.data",
      "shipping_methods.shipping_option_id", "shipping_methods.amount", "shipping_methods.data",
      "shipping_address.first_name", "shipping_address.last_name", "shipping_address.address_1",
      "shipping_address.postal_code", "shipping_address.city", "shipping_address.phone",
    ],
    filters: { id: cart_id },
  })
  const kurv = data[0]
  if (!kurv) {
    return null
  }
  return {
    ferdig: !!kurv.completed_at,
    tom: !(kurv.items ?? []).length,
    leverandorer: (kurv.payment_collection?.payment_sessions ?? []).flatMap((s) => (s?.provider_id ? [s.provider_id] : [])),
    kort:
      ((kurv.payment_collection?.payment_sessions ?? []).find((s) => s?.provider_id === STRIPE_BETALING)?.data as
        | Record<string, unknown>
        | undefined) ?? null,
    metoder: (kurv.shipping_methods ?? []).flatMap((m) =>
      m ? [{ shipping_option_id: m.shipping_option_id ?? null, belop: tall(m.amount), hentested_id: hentestedIdFra(m.data) }] : []
    ),
    epost: kurv.email ?? null,
    kunde_id: kurv.customer?.has_account ? (kurv.customer_id ?? null) : null,
    adresse: tilAdresse(kurv.shipping_address),
  }
}

async function lesFraktmater(container: MedusaContainer, ider: string[]): Promise<Fraktmate[]> {
  if (!ider.length) {
    return []
  }
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "shipping_option",
    fields: ["id", "data"],
    filters: { id: ider },
  })
  return data.map((f) => ({
    id: f.id,
    dropp_id: (f.data?.dropp_id as string | undefined) ?? null,
    tillegg: f.data?.tillegg === true,
    henting: f.data?.henting === true,
  }))
}

// Reglene for et brett som skal kjøpes: droppet åpent og fristen ikke ute, hele enheter, riktig rabatt,
// nok plugger igjen, og droppets egen frakt.
export async function kontrollerBrettForKasse(container: MedusaContainer, g: Brettgrunnlag) {
  if (!g.linjer.length) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.tomt")
  }
  kontrollerBrett(g)
  await kontrollerSelger(container, g.dropp.id)
  kontrollerLager(g, await lesIgjen(container, g))
}

// Bare næringsdrivende bønder selger gjennom kassen (vilkårene, /vilkar og /vilkar-for-bonder). Da gjelder
// forbrukerkjøpsloven og angrerettloven, og kassen kan si «Selgeren er næringsdrivende» (angrerettloven § 9 a).
// Organisasjonsnummeret i profilen er bondens erklæring. Uten det tar kassen ikke imot bestillingen.
async function kontrollerSelger(container: MedusaContainer, dropp_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "dropp",
    fields: ["id", "bonde.orgnr"],
    filters: { id: dropp_id },
  })
  const orgnr = (data[0] as { bonde?: { orgnr?: string | null } } | undefined)?.bonde?.orgnr
  if (!orgnr?.trim()) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.selgerUtenForetak")
  }
}

// Den siste kontrollen, inne i Medusas fullføring (validate-kroken i completeCartWorkflow).
// En handlekurv som alt er en ordre, slippes gjennom: da gir Medusa tilbake den samme ordren, og et dobbelt trykk
// lager aldri to. Lageret ville dessuten sett brettets egne reservasjoner og sagt nei.
// Uten betaling: alt annet, før kortbetalingen startes (src/workflows/betaling/start-betaling.ts).
export async function kontrollerKasse(container: MedusaContainer, cart_id: string, { betaling = true } = {}) {
  const kurv = await lesKurv(container, cart_id)
  if (!kurv || kurv.ferdig) {
    return
  }
  if (betaling) {
    kontrollerBetalingsmater(kurv.leverandorer)
  }
  const g = await lesBrettgrunnlag(container, cart_id)
  if (!g) {
    return kontrollerForKjop(container, cart_id)
  }
  await kontrollerBrettForKasse(container, g)
  kontrollerAdresse(kurv.adresse)
  // Én bestilling per kunde per dropp: et vanlig brett når hun ikke har en åpen bestilling, ellers et tillegg til den.
  await kontrollerEnBestilling(container, g, kurv)
  const ider = kurv.metoder.flatMap((m) => (m.shipping_option_id ? [m.shipping_option_id] : []))
  // Tillegget er kontrollert mot bestillingen over (samme dropp, e-post og adresse), så hentestedet på den er det
  // tillegget skal ha.
  const bestilling = g.tillegg_til ? await lesKundeordreMedId(container, g.tillegg_til) : null
  kontrollerFrakt(g, kurv.metoder, await lesFraktmater(container, ider), {
    adresse: kurv.adresse,
    hentesteder: await lesAktiveHentesteder(container, g.dropp.id),
    bestillingens: bestilling?.hentested_id ?? null,
  })
  if (betaling && kurv.kort) {
    await kontrollerKortokten(container, cart_id, kurv.kort)
  }
}

// KORTBETALINGEN (Stripe, src/modules/stripe-betaling, docs/betaling-i-kassen.md). Betalingen lages på bondens egen konto, og
// andelen vår er application_fee_amount. Kunden bestemmer ingenting av det: kontoen, beløpet og andelen regnes her,
// når betalingen startes (src/workflows/betaling/start-betaling.ts), og på nytt rett før ordren lages.

// Andelen vår i øre: prosenten av plantesalget (varene etter all rabatt, med merverdiavgift, uten frakt), som i
// src/lib/fordeling.ts. Avrundet til nærmeste hele øre. Den faste avgiften per dropp trekkes ikke her.
export const andelOre = (varer: number, prosent: number) => Math.round((tilOre(varer) * prosent) / 100)

// Det betalingen hos Stripe skal være, regnet fra handlekurven og bonden slik de er nå.
export type Kortkrav = {
  cart_id: string
  // Bondens konto hos Stripe, og om den kan ta imot kort.
  konto: string | null
  klar: boolean
  belop_ore: number
  avgift_ore: number
  // Det som står på betalingen hos Stripe, så bonden og vi kan finne den igjen.
  metadata: Record<string, string | null>
}

export async function lesKortkrav(container: MedusaContainer, cart_id: string): Promise<Kortkrav> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "cart",
    fields: [
      "id", "total", "item_total", "metadata", "items.adjustments.code", "items.adjustments.amount",
      "dropp.id", "dropp.bonde.id", "dropp.bonde.stripe_konto", "dropp.bonde.betaling_klar",
    ],
    filters: { id: cart_id },
  })
  const kurv = data[0]
  const bonde = (kurv?.dropp as { bonde?: { id: string; stripe_konto: string | null; betaling_klar: boolean } } | undefined)
    ?.bonde
  if (!kurv?.dropp || !bonde) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  const { andel_dropp } = andeler(await lesAbonnement(container, bonde.id))
  const metadata = (kurv.metadata ?? {}) as Record<string, unknown>
  // Rabattkoden slik kassen har kontrollert den, og bare når den faktisk gir rabatt på brettet. Teksten i
  // handlekurvens metadata alene sier ingenting.
  const g = await lesBrettgrunnlag(container, cart_id)
  const kode = g ? gyldigKode(g) : null
  const rabatt = kode ? (rabattPerKode(kurv.items ?? [])[kode.kode] ?? 0) : 0
  const rabattkode = kode && rabatt > 0 ? kode.kode : null
  return {
    cart_id,
    konto: bonde.stripe_konto ?? null,
    klar: !!bonde.stripe_konto && bonde.betaling_klar === true,
    belop_ore: tilOre(tall(kurv.total)),
    avgift_ore: andelOre(tall(kurv.item_total), andel_dropp),
    metadata: {
      cart_id,
      dropp_id: kurv.dropp.id,
      bonde_id: bonde.id,
      tillegg_til: tilleggTil(metadata),
      rabattkode,
      rabatt_ore: rabattkode ? String(tilOre(rabatt)) : null,
    },
  }
}

// Betalingen slik Stripe har den, hentet med bondens konto.
export type Stripebetaling = {
  amount: number
  currency: string
  application_fee_amount: number | null
  status: string
  metadata: Record<string, string> | null
}

// Betalingen må være på bondens konto, for handlekurvens sum, med andelen regnet på nytt, og kortet må være
// reservert. Ellers lages ingen ordre, og kassen kansellerer reservasjonen (src/workflows/kasse/fullfor-brett.ts).
export function kontrollerKortbetaling(krav: Kortkrav, b: Stripebetaling) {
  if (!krav.klar || !krav.konto) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.betalingIkkeKlar")
  }
  if (
    b.currency !== "nok" ||
    b.amount !== krav.belop_ore ||
    (b.application_fee_amount ?? 0) !== krav.avgift_ore ||
    b.metadata?.cart_id !== krav.cart_id
  ) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.betalingStemmerIkke")
  }
  if (b.status !== "requires_capture") {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.ikkeBetalt")
  }
}

// Økten i Medusa må peke på en betaling på bondens konto. Betalingen hentes så med bondens konto, ikke kontoen som står
// på økten, så en betaling på en annen konto finnes ikke der. Gir id-en til betalingen.
export function kontrollerOktdata(krav: Kortkrav, data: Record<string, unknown>) {
  if (!krav.klar || !krav.konto) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.betalingIkkeKlar")
  }
  if (data.konto !== krav.konto || typeof data.id !== "string" || !data.id.startsWith("pi_")) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.betalingStemmerIkke")
  }
  return { id: data.id, konto: krav.konto }
}

// Stripe svarte, og sa nei: betalingen finnes ikke på kontoen, eller kallet er feil. 401 (nøkkelen), 429 (for mange
// kall), 5xx og feil uten svar (nettet) betyr at vi ikke fikk svar, og sier ingenting om betalingen.
export const stripeSaNei = (e: unknown) => {
  const status = e && typeof e === "object" && "statusCode" in e ? Number(e.statusCode) : 0
  return status >= 400 && status < 500 && status !== 401 && status !== 429
}

async function kontrollerKortokten(container: MedusaContainer, cart_id: string, data: Record<string, unknown>) {
  const krav = await lesKortkrav(container, cart_id)
  const { id, konto } = kontrollerOktdata(krav, data)
  const pi = await stripe()
    .paymentIntents.retrieve(id, {}, { stripeAccount: konto })
    .catch((e: unknown) => {
      if (stripeSaNei(e)) {
        throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.betalingStemmerIkke")
      }
      // Ikke et regelbrudd: reservasjonen står, og kassen, hendelsen fra Stripe eller jobben prøver igjen.
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Fikk ikke svar fra Stripe om betalingen ${id}: ${e instanceof Error ? e.message : String(e)}`
      )
    })
  kontrollerKortbetaling(krav, pi)
}

// Medusas POST /store/carts/:id tar metadata fra klienten, og fullføringen kopierer handlekurvens metadata over på
// ordren. På et brett skriver bare kassen metadata (src/workflows/kasse, src/workflows/brett). Medusas rute kan
// fortsatt endre annet, som språket. Å lage en handlekurv (POST /store/carts) gir aldri et brett, for et brett lages
// bare av POST /store/dropp/:handle/brett, og overføring til en konto (POST /store/carts/:id/customer) tar ikke metadata.
export async function stoppMetadataPaBrett(
  req: { params: Record<string, string>; body?: unknown; scope: MedusaContainer },
  _res: unknown,
  neste: () => void
) {
  const body = req.body
  if (body && typeof body === "object" && "metadata" in body) {
    const { data } = await req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "cart",
      fields: ["id", "dropp.id"],
      filters: { id: req.params.id },
    })
    if (data[0]?.dropp) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.brukKassen")
    }
  }
  neste()
}

// Medusas egen rute for å fullføre en handlekurv (POST /store/carts/:id/complete) avviser brett. Et brett blir en ordre
// bare gjennom kassen (POST /store/brett/:id/fullfor), som holder lagerlåsen for droppet. Reglene og vernet mot
// manuell betaling kontrolleres uansett i validate-kroken, også for handlekurver som fullføres andre veier.
export async function stoppFullforingUtenomKassen(
  req: { params: Record<string, string>; scope: MedusaContainer },
  _res: unknown,
  neste: () => void
) {
  const { data } = await req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "cart",
    fields: ["id", "dropp.id"],
    filters: { id: req.params.id },
  })
  if (data[0]?.dropp) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.brukKassen")
  }
  neste()
}

// Medusas GET /store/orders/:id gir ordren til alle som har id-en, med navn, adresse og telefon. Her bare til den
// innloggede kunden som eier den. Ellers er svaret det samme som når ordren ikke finnes. Kvitteringen uten innlogging
// går gjennom /store/bestilling/:id med nøkkelen. Listen (/store/orders) krever innlogging og gir bare egne ordre
// fra før. Overføring av ordre mellom kunder brukes ikke, og er stengt.
export async function bareEgenOrdre(
  req: { params: Record<string, string>; scope: MedusaContainer; auth_context?: { actor_id?: string } },
  _res: unknown,
  neste: () => void
) {
  const kunde_id = req.auth_context?.actor_id
  const { data } = kunde_id
    ? await req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
        entity: "order",
        fields: ["id", "customer_id"],
        filters: { id: req.params.id },
      })
    : { data: [] }
  if (!kunde_id || data[0]?.customer_id !== kunde_id) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  neste()
}

// Medusas egne ruter for betalingsøkter (POST /store/payment-collections/:id/payment-sessions og …/:session_id) tar
// data fra klienten. Kortbetalingen startes bare gjennom kassen (POST /store/brett/:id/betaling), der serveren
// bestemmer kontoen, beløpet og andelen. Her avvises økter med kortbetalingen, og endringer i dem.
export async function stoppKortbetalingUtenomKassen(
  req: { params: Record<string, string>; body?: unknown; scope: MedusaContainer },
  _res: unknown,
  neste: () => void
) {
  const leverandor = (req.body as { provider_id?: unknown } | undefined)?.provider_id
  let kort = leverandor === STRIPE_BETALING
  if (!kort && req.params.session_id) {
    const { data } = await req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "payment_session",
      fields: ["id", "provider_id"],
      filters: { id: req.params.session_id },
    })
    kort = data[0]?.provider_id === STRIPE_BETALING
  }
  if (kort) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.brukKassen")
  }
  neste()
}

export function stengtOrdreoverforing() {
  throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
}

// SELGEREN slik hun står i profilen idet kunden bestiller. Lagres på ordren, så kvitteringen viser det kunden
// handlet under, også om bonden endrer profilen senere.
export type Selger = {
  handle: string
  merke: string
  navn: string
  sted: string
  firmanavn: string | null
  orgnr: string | null
  // Registrert i Merverdiavgiftsregisteret da kunden bestilte. Bare da står merverdiavgiften og «MVA».
  mva_registrert: boolean
  adresse: string | null
  postnummer: string | null
  poststed: string | null
  epost: string | null
  telefon: string | null
}

export const SELGERFELT = [
  "handle", "merke", "navn", "sted", "firmanavn", "orgnr", "mva_registrert", "adresse", "postnummer", "poststed", "epost",
  "telefon",
] as const

export const tilSelger = (
  bonde: Record<Exclude<(typeof SELGERFELT)[number], "mva_registrert">, string | null> & { mva_registrert: boolean | null }
): Selger => ({
  handle: bonde.handle ?? "",
  merke: bonde.merke ?? "",
  navn: bonde.navn ?? "",
  sted: bonde.sted ?? "",
  firmanavn: bonde.firmanavn,
  orgnr: bonde.orgnr,
  mva_registrert: bonde.mva_registrert === true,
  adresse: bonde.adresse,
  postnummer: bonde.postnummer,
  poststed: bonde.poststed,
  epost: bonde.epost,
  telefon: bonde.telefon,
})

// KVITTERINGEN kan ses av kontoen som bestilte, eller med nøkkelen i lenken. Nøkkelen lages når ordren lages, og står
// i lenken i e-posten og i adressen kunden sendes til etter betalingen.
export const lagKvitteringsnokkel = () => randomBytes(24).toString("base64url")

export const sammeNokkel = (lagret: unknown, oppgitt: unknown) => {
  if (typeof lagret !== "string" || typeof oppgitt !== "string" || !lagret || lagret.length !== oppgitt.length) {
    return false
  }
  return timingSafeEqual(Buffer.from(lagret), Buffer.from(oppgitt))
}

// Nøklene ordren arver fra handlekurven. Kassen skriver dem, og kontrollerer dem før ordren lages (tillegg_til i
// src/lib/tillegg.ts). Alt annet Medusa har kopiert fra handlekurven, tas bort: før sperren over kunne klienten skrive
// hva som helst der, også merkingen av utbetalingen (utbetaling_*), fasen og selgeren. rabattkode arves bare når
// ordren har rabatt fra den koden.
const ARVES = ["tillegg_til", "sprak", "melding", "droppvarsel", "droppvarsel_versjon", "vilkar"]

// Tidspunktet kunden godtok vilkårene: det kassen skrev på handlekurven (start-betaling eller fullfor-brett), når det
// ligger mellom at handlekurven ble laget og at ordren ble laget. Ellers tidspunktet ordren ble laget.
export function vilkarGodtattAt(verdi: unknown, laget: Date | string, ordre: Date | string) {
  const tid = typeof verdi === "string" ? Date.parse(verdi) : Number.NaN
  const fra = new Date(laget).getTime()
  const til = new Date(ordre).getTime()
  return new Date(Number.isFinite(tid) && tid >= fra && tid <= til ? tid : til).toISOString()
}

// Fasen da ordren ble laget, som er da kassen kontrollerte brettet for siste gang (validate-kroken rett før).
// Ikke når ordren lenkes, for det kan jobben gjøre senere (src/jobs/trekk-kortbetalinger.ts).
export const faseVed = (frist_at: Date | string | null, tid: Date | string) =>
  frist_at && new Date(tid).getTime() > new Date(frist_at).getTime() ? "sluttsalg" : "ordinaer"

// Metadata på ordren: det som arves, og det serveren bestemmer. "" tar en nøkkel bort, for Medusa slår sammen metadata
// (mergeMetadata i @medusajs/utils).
export function ordremetadata(
  fra: Record<string, unknown>,
  { rabattkode, ...server }: { rabattkode: string | null } & Record<string, unknown>
): Record<string, unknown> {
  const ut: Record<string, unknown> = Object.fromEntries(Object.keys(fra).map((nokkel) => [nokkel, ""]))
  for (const nokkel of ARVES) {
    if (nokkel in fra) {
      ut[nokkel] = fra[nokkel]
    }
  }
  return { ...ut, rabattkode: rabattkode ?? "", ...server }
}

// ORDREN FRA ET BRETT: lenkes til droppet (src/links/dropp-ordre.ts), og får selgeren, fasen og nøkkelen til
// kvitteringen i metadata. Medusas fullføring har ingen krok etter at ordren er laget som en app kan bruke, så dette
// kjøres av kassen rett etter fullføringen (src/workflows/kasse/fullfor-brett.ts), av reparasjonen når fullføringen
// stoppet midt i (src/workflows/kasse/reparer-kjop.ts), og av e-posten når ordren er lagt inn, for ordre som er
// fullført en annen vei (src/subscribers/ordre-lagt-inn.ts). Metadata skrives før lenken lages, så lenken er tegnet på
// at serveren har skrevet dem. Da gjøres ingenting igjen, og nøkkelen og selgeren står fast. Gir false når ordren ikke
// kommer fra et brett.
export async function knyttOrdreTilDropp(container: MedusaContainer, order_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: ordrer } = await query.graph({
    entity: "order",
    fields: ["id", "created_at", "metadata", "dropp.id", "items.adjustments.code", "items.adjustments.amount"],
    filters: { id: order_id },
  })
  const ordre = ordrer[0]
  if (!ordre) {
    return false
  }
  if (ordre.dropp) {
    return true
  }
  const metadata = (ordre.metadata ?? {}) as Record<string, unknown>
  const { data: koblinger } = await query.graph({
    entity: "order_cart",
    fields: ["cart_id"],
    filters: { order_id },
  })
  const cart_id = koblinger[0]?.cart_id
  if (!cart_id) {
    return false
  }
  const { data: kurver } = await query.graph({
    entity: "cart",
    fields: [
      "id", "created_at", "dropp.id", "dropp.handle", "dropp.frist_at", "dropp.bonde.id",
      ...SELGERFELT.map((felt) => `dropp.bonde.${felt}`),
    ],
    filters: { id: cart_id },
  })
  const kurv = kurver[0]
  const dropp = kurv?.dropp
  if (!dropp) {
    return false
  }
  const kode = typeof metadata.rabattkode === "string" ? metadata.rabattkode : null
  await container.resolve(Modules.ORDER).updateOrders([
    {
      id: order_id,
      metadata: ordremetadata(metadata, {
        rabattkode: kode && (rabattPerKode(ordre.items ?? [])[kode] ?? 0) > 0 ? kode : null,
        dropp_id: dropp.id,
        dropp_handle: dropp.handle,
        bonde_id: dropp.bonde?.id ?? null,
        selger: dropp.bonde ? tilSelger(dropp.bonde) : null,
        // Fasen da ordren ble laget, og fristen: kvitteringen sier om bestillingen kan avbestilles gratis til
        // fristen, eller er bindende fordi den ble gjort i sluttsalget (src/lib/fase.ts). Fristen kan flyttes senere,
        // men det kunden fikk beskjed om, står.
        fase: faseVed(dropp.frist_at, ordre.created_at),
        frist_at: dropp.frist_at ? new Date(dropp.frist_at).toISOString() : null,
        kvittering_nokkel: lagKvitteringsnokkel(),
        vilkar_godtatt_at: vilkarGodtattAt(metadata.vilkar_godtatt_at, kurv.created_at, ordre.created_at),
      }),
    },
  ])
  await container.resolve(ContainerRegistrationKeys.LINK).create({
    [DROPP_MODULE]: { dropp_id: dropp.id },
    [Modules.ORDER]: { order_id },
  })
  return true
}

// Versjonen av vilkårene kunden sier ja til i kassen: datoen kjøpsvilkårene på /vilkar gjelder fra. Lagres på ordren
// sammen med tidspunktet. Byttes når kjøpsvilkårene (apps/storefront/src/i18n/meldinger/*/juss.json, «vilkar») eller
// punktene i kassen (kasse.json, «vilkar») endres, og datoen på sidene byttes samtidig (juss.json, «felles.gjelderFra»).
export const VILKARSVERSJON = "2026-12-29"

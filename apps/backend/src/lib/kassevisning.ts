import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError } from "@medusajs/framework/utils"
import { lesBrettgrunnlag, tilBrett } from "./brett"
import { fase, kanBestilles } from "./fase"
import { type Henting, hentestedIdFra, hentestedIdForOrdre, lesAktiveHentesteder, lesHentestederMedId, tilHenting } from "./hentested"
import { lesMedbonderI } from "./medbonde"
import { MANUELL_BETALING, type Selger } from "./kasse"
import { rabatterIOrdre } from "./rabattkode"
import { lommeboknavn, STRIPE_BETALING, stripeErPa, stripeErTest, tilOre } from "./stripe"
import { BETALINGSSTATUSFELT, type Raordre, statusFor, tilBondeordre, tilleggTil } from "./ordre"
import { feil } from "./tekster"
import { finnApenBestilling, lesKundeordreMedId, lesPakke } from "./tillegg"

// Det kassen og kvitteringen i butikken viser. Alle beløp er Medusas, i kroner med merverdiavgift.
// Butikken regner ingenting selv (docs/kasse.md).

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

// Summen slik Medusa har regnet den. Rabatten er forskjellen mellom varene før og etter kampanjene, som i brettet.
const summer = (k: {
  original_item_total?: unknown
  item_total?: unknown
  shipping_total?: unknown
  tax_total?: unknown
  total?: unknown
}) => ({
  varer: tall(k.original_item_total),
  rabatt: Math.round((tall(k.original_item_total) - tall(k.item_total)) * 100) / 100,
  frakt: tall(k.shipping_total),
  mva: tall(k.tax_total),
  total: tall(k.total),
})

type Adresse = {
  first_name?: string | null
  last_name?: string | null
  address_1?: string | null
  postal_code?: string | null
  city?: string | null
  phone?: string | null
} | null | undefined

const tilAdresse = (a: Adresse) =>
  a?.address_1
    ? {
        fornavn: a.first_name ?? "",
        etternavn: a.last_name ?? "",
        adresse: a.address_1,
        postnummer: a.postal_code ?? "",
        poststed: a.city ?? "",
        telefon: a.phone ?? null,
      }
    : null

// Medbøndene i droppet slik kassen, kvitteringen og e-postene nevner dem: merket, og adressen til siden.
const medbondemerker = async (container: MedusaContainer, rader: ({ bonde_id: string } | null)[]) =>
  (await lesMedbonderI(container, rader)).map(({ handle, merke }) => ({ handle, merke }))

// Hentestedet slik kunden ser det i kassen og på kvitteringen: stedet, ikke hvilken bonde som har det.
const stedet = (h: Henting) => ({
  id: h.id,
  navn: h.navn,
  adresse: h.adresse,
  postnummer: h.postnummer,
  poststed: h.poststed,
  merknad: h.merknad,
})

// GET /store/brett/:id/kasse. Kassen viser bare det som er offentlig om selgeren. Gateadressen står i kvitteringen.
export async function lesKasse(container: MedusaContainer, cart_id: string, kunde_id?: string) {
  const g = await lesBrettgrunnlag(container, cart_id)
  if (!g || g.ferdig) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  const { data: kurver } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "cart",
    fields: [
      "id", "email", "region_id", "customer_id", "customer.has_account", "metadata",
      "original_item_total", "item_total", "shipping_total", "tax_total", "total",
      "shipping_address.*", "shipping_methods.id", "shipping_methods.shipping_option_id", "shipping_methods.data",
      "payment_collection.payment_sessions.provider_id",
      "dropp.navn", "dropp.sendes",
      "dropp.bonde.handle", "dropp.bonde.merke", "dropp.bonde.navn", "dropp.bonde.sted",
      "dropp.bonde.bilde", "dropp.bonde.bilde_fokus", "dropp.bonde.bilde_zoom",
      "dropp.bonde.firmanavn", "dropp.bonde.orgnr", "dropp.bonde.mva_registrert", "dropp.bonde.poststed",
      "dropp.bonde.epost", "dropp.bonde.stripe_konto", "dropp.bonde.betaling_klar",
      "dropp.medbonder.bonde_id",
    ],
    filters: { id: cart_id },
  })
  const kurv = kurver[0]
  if (kurv.customer?.has_account && kurv.customer_id !== kunde_id) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  const bonde = kurv.dropp?.bonde
  const adresse = tilAdresse(kurv.shipping_address)
  // Den innloggede kunden har alt en åpen bestilling i droppet, og brettet er ikke et tillegg til den ennå. Butikken
  // gjør det til et tillegg før kassen vises (POST /store/bestilling/:id/tillegg), så hun slipper adressen og frakten.
  const apen = !g.tillegg && kunde_id ? await finnApenBestilling(container, g.dropp.id, { kunde_id }) : null
  // Brettet var et tillegg, men bestillingen kan ikke legges til på lenger. Det er et vanlig brett igjen, og
  // adressen må lagres på nytt, så frakten kommer på (src/workflows/kasse/forbered-kasse.ts).
  const stengt = !!g.tillegg_til && !g.tillegg
  // HENT SELV (src/lib/hentested.ts). Stedene kunden kan velge, og stedet som er valgt på brettet. For et tillegg er
  // stedet bestillingens, og det står på tillegget. Uten aktive hentesteder er lista tom, og kassen er som før.
  const hentesteder = g.tillegg ? [] : await lesAktiveHentesteder(container, g.dropp.id)
  const valgt = (kurv.shipping_methods ?? []).map((m) => hentestedIdFra(m?.data)).find(Boolean) ?? null
  const bestillingens = g.tillegg_til && g.tillegg ? await lesKundeordreMedId(container, g.tillegg_til) : null
  const [tilleggssted] = bestillingens?.hentested_id ? await lesHentestederMedId(container, [bestillingens.hentested_id]) : []
  // Stedet kunden valgte, er slått av siden. Da må hun velge på nytt, og summen er ikke klar.
  const stedFins = !!valgt && hentesteder.some((h) => h.id === valgt)
  return {
    brett: tilBrett(g),
    // Bestillingen brettet legges til på. Da er adressen bestillingens, og det er ingen ny frakt. Hentes
    // bestillingen, står stedet her, og tillegget hentes der.
    tillegg: g.tillegg ? { nummer: g.tillegg.nummer, henting: tilleggssted ? stedet(tilleggssted) : null } : null,
    hentesteder: hentesteder.map(stedet),
    // Hentestedet kunden har valgt, når det fortsatt er et av dem over. Ellers sendes pakken.
    henting: stedFins ? valgt : null,
    // Kunden valgte et hentested som er slått av eller tatt ut av droppet. Adressen på brettet er da stedets, og den
    // skal ikke fylles inn i skjemaet som kundens egen.
    henting_borte: !!valgt && !stedFins,
    tillegg_stengt: stengt,
    apen_bestilling: apen ? { id: apen.id } : null,
    dropp: {
      handle: g.dropp.handle,
      navn: kurv.dropp?.navn ?? "",
      sendes: kurv.dropp?.sendes ?? "",
      frakt: g.tillegg ? 0 : g.dropp.frakt,
      kan_bestilles: kanBestilles(g.dropp),
      // Bøndene som selger sammen med selgeren. De står der droppet nevnes («Scoop fra …»), ikke som selger.
      medbonder: await medbondemerker(container, kurv.dropp?.medbonder ?? []),
      // Fristene og fasen, så kassen kan si når gratis avbestilling slutter, og at sluttsalget er bindende.
      frist_at: g.dropp.frist_at,
      stenger_at: g.dropp.stenger_at,
      fase: fase(g.dropp),
    },
    selger: bonde
      ? {
          handle: bonde.handle,
          merke: bonde.merke,
          navn: bonde.navn,
          sted: bonde.sted,
          bilde: bonde.bilde,
          bilde_fokus: bonde.bilde_fokus,
          bilde_zoom: bonde.bilde_zoom,
          firmanavn: bonde.firmanavn,
          orgnr: bonde.orgnr,
          // Bare da sier kassen at prisene er med merverdiavgift, og viser den.
          mva_registrert: bonde.mva_registrert === true,
          poststed: bonde.poststed,
          epost: bonde.epost,
        }
      : null,
    kunde: {
      epost: kurv.email ?? null,
      innlogget: !!kurv.customer?.has_account,
      adresse,
      melding: typeof kurv.metadata?.melding === "string" ? kurv.metadata.melding : null,
      varsel: kurv.metadata?.droppvarsel === true,
    },
    // Adressen og frakten er lagt inn, så summen under er den som skal betales. Et tillegg har adressen fra
    // bestillingen, og fraktmåten til 0 kr legges på rett før betalingen (POST /store/brett/:id/tillegg).
    klar: !!(
      adresse &&
      kurv.email &&
      (g.tillegg || (!stengt && (kurv.shipping_methods ?? []).length && (!valgt || stedFins)))
    ),
    region_id: kurv.region_id,
    sum: summer(kurv),
    betaling: (kurv.payment_collection?.payment_sessions ?? [])[0]?.provider_id ?? null,
    // Bonden kan ta imot betalingen: med kort når Stripe er på (kontoen er koblet til og godkjent hos Stripe), ellers
    // med Medusas manuelle betaling lokalt.
    kan_ta_betalt: !stripeErPa() || !!(bonde?.stripe_konto && bonde.betaling_klar),
    // Det Stripes kortfelt trenger i nettleseren: den publiserbare nøkkelen, bondens konto og beløpet i øre. Selve
    // betalingen, med konto, beløp og andel, lager serveren (POST /store/brett/:id/betaling).
    kort:
      stripeErPa() && process.env.STRIPE_PUBLISHABLE_KEY && bonde?.stripe_konto && bonde.betaling_klar
        ? {
            nokkel: process.env.STRIPE_PUBLISHABLE_KEY,
            konto: bonde.stripe_konto,
            belop_ore: tilOre(tall(kurv.total)),
            test: stripeErTest(),
          }
        : null,
  }
}

// Navnet på kortet slik kunden kjenner det. Stripe sier «visa», «mastercard» og så videre.
const KORTMERKER: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  discover: "Discover",
  diners: "Diners Club",
  jcb: "JCB",
  unionpay: "UnionPay",
  cartes_bancaires: "Cartes Bancaires",
}

// Hvordan ordren er betalt: med kort (merket og de fire siste sifrene fra Stripe), eller med den manuelle betalingen.
// lommebok er «Apple Pay» eller «Google Pay» når kortet lå der. Da vises navnet på lommeboken, ikke sifrene.
// avgift_ore er andelen vår som Stripe trekker fra betalingen (application_fee_amount).
type Betalingsmate =
  | { mate: "kort"; merke: string | null; siste4: string | null; lommebok: string | null; test: boolean; avgift_ore: number }
  | { mate: "manuell" }

function betalingsmate(betalinger: { provider_id: string; data: Record<string, unknown> | null }[]): Betalingsmate | null {
  const kort = betalinger.find((b) => b.provider_id === STRIPE_BETALING)
  if (kort) {
    const k = (kort.data?.kort ?? null) as { merke?: string; siste4?: string; lommebok?: string | null } | null
    return {
      mate: "kort",
      merke: k?.merke ? (KORTMERKER[k.merke] ?? k.merke) : null,
      siste4: k?.siste4 || null,
      lommebok: lommeboknavn(k?.lommebok),
      test: kort.data?.livemode === false,
      avgift_ore: typeof kort.data?.avgift_ore === "number" ? kort.data.avgift_ore : 0,
    }
  }
  return betalinger.some((b) => b.provider_id === MANUELL_BETALING) ? { mate: "manuell" } : null
}

// Én ordre slik kvitteringen og e-postene viser den. Gir null når ordren ikke er et brett. Er ordren et tillegg til
// en bestilling, er dette tillegget alene. Bestillingen med tilleggene foldet inn gir lesBestilling.
export async function lesOrdre(container: MedusaContainer, order_id: string) {
  const { data: ordrer } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "order",
    fields: [
      "id", "display_id", "email", "created_at", "customer_id", "metadata", "status",
      "fulfillments.id", "fulfillments.shipped_at", "fulfillments.canceled_at", "fulfillments.labels.tracking_number",
      "fulfillments.delivered_at", "shipping_methods.data",
      ...BETALINGSSTATUSFELT,
      "original_item_total", "item_total", "shipping_total", "tax_total", "total",
      "items.id", "items.product_id", "items.product_title", "items.title", "items.quantity", "items.original_total",
      "shipping_address.*",
      "payment_collections.payments.provider_id", "payment_collections.payments.data",
      "dropp.id", "dropp.handle", "dropp.navn", "dropp.sendes", "dropp.status", "dropp.frist_at", "dropp.stenger_at",
      "dropp.varer.id", "dropp.varer.type", "dropp.varer.innhold.antall", "dropp.varer.product.id",
      "dropp.bonde.handle", "dropp.bonde.merke", "dropp.bonde.sprak", "dropp.bonde.epost", "dropp.bonde.mva_registrert",
      "dropp.bonde.bilde", "dropp.bonde.bilde_fokus", "dropp.bonde.bilde_zoom",
      "dropp.bonde.customers.email", "dropp.medbonder.bonde_id",
    ],
    filters: { id: order_id },
  })
  const ordre = ordrer[0]
  if (!ordre?.dropp) {
    return null
  }
  const dropp = ordre.dropp
  const metadata = (ordre.metadata ?? {}) as Record<string, unknown>
  const varer = (dropp.varer ?? []).flatMap((v) => (v ? [v] : []))
  const linjer = (ordre.items ?? []).flatMap((item) => {
    if (!item) {
      return []
    }
    const vare = varer.find((v) => v.product?.id === item.product_id)
    const antall = tall(item.quantity)
    const iPakken = (vare?.innhold ?? []).reduce((sum, i) => sum + (i?.antall ?? 0), 0)
    return [
      {
        vare_id: vare?.id ?? null,
        navn: item.product_title || item.title,
        type: vare?.type ?? "sort",
        antall,
        plugger: vare?.type === "pakke" ? antall * iPakken : antall,
        sum: tall(item.original_total),
      },
    ]
  })
  const betalinger = (ordre.payment_collections ?? []).flatMap((pc) =>
    (pc?.payments ?? []).flatMap((p) =>
      p?.provider_id ? [{ provider_id: p.provider_id, data: (p.data ?? null) as Record<string, unknown> | null }] : []
    )
  )
  const betaling = betalingsmate(betalinger)
  const { rabattkode, mengderabatt } = await rabatterIOrdre(container, order_id)
  const hentested_id = hentestedIdForOrdre(ordre)
  const [hentested] = hentested_id ? await lesHentestederMedId(container, [hentested_id]) : []
  const bondeordre = tilBondeordre(ordre as Raordre, [])
  return {
    id: ordre.id,
    nummer: String(ordre.display_id ?? ""),
    epost: ordre.email ?? null,
    lagt_inn: ordre.created_at,
    customer_id: ordre.customer_id ?? null,
    // Bestillingen denne ordren er et tillegg til, og tilleggene som er foldet inn (bare fra lesBestilling).
    tillegg_til: tilleggTil(metadata),
    tillegg: [] as {
      id: string
      nummer: string
      lagt_inn: Date | string
      plugger: number
      total: number
      betaling: Betalingsmate | null
    }[],
    // Droppet er åpent og bestillingen er ikke pakket: kunden kan legge til flere plugger uten ny frakt.
    kan_legge_til: false,
    dropp_apent: kanBestilles({ status: dropp.status ?? "", frist_at: dropp.frist_at ?? null, stenger_at: dropp.stenger_at ?? null }),
    // Kunden har sagt ja til e-post om at det er kommet mer i droppet, og om at det snart stenger.
    droppvarsel: metadata.droppvarsel === true,
    sprak: typeof metadata.sprak === "string" ? metadata.sprak : "nb",
    nokkel: typeof metadata.kvittering_nokkel === "string" ? metadata.kvittering_nokkel : null,
    vilkar: {
      versjon: typeof metadata.vilkar === "string" ? metadata.vilkar : null,
      godtatt_at: typeof metadata.vilkar_godtatt_at === "string" ? metadata.vilkar_godtatt_at : null,
    },
    // Medusas testbetaling, eller kort med Stripes testnøkler: ingen penger er trukket.
    test: betaling?.mate === "manuell" || (betaling?.mate === "kort" && betaling.test),
    betaling,
    // Rabattkodene bonden sendte ut i sluttsalget, med det hver ga i kroner (src/lib/rabattkode.ts). Én ordre har
    // høyst én, men en bestilling med tillegg kan ha flere: bonden kan stoppe en kode og lage en ny.
    rabattkoder: rabattkode ? [rabattkode] : [],
    // Rabattrinnet i droppet. Beløpet er det mengderabatten ga i denne ordren.
    mengderabatt,
    // Betalt, pakket, sendt eller refundert, og sporingen når bonden har sendt (src/lib/ordre.ts). En bestilling som
    // hentes, er «sendt» når den er klar til henting, og hentet_at er satt når bonden har merket den hentet.
    status: statusFor(ordre as Raordre),
    sporingsnummer: bondeordre.sporingsnummer,
    // Hentestedet når kunden henter selv. Adressen over er da stedets.
    henting: hentested ? tilHenting(hentested) : null,
    hentet_at: bondeordre.hentet_at,
    linjer,
    plugger: linjer.reduce((sum, l) => sum + l.plugger, 0),
    sum: summer(ordre),
    adresse: tilAdresse(ordre.shipping_address),
    dropp: {
      handle: dropp.handle ?? "",
      navn: dropp.navn ?? "",
      sendes: dropp.sendes ?? "",
      frist_at: dropp.frist_at ?? null,
      stenger_at: dropp.stenger_at ?? null,
      // Bøndene som selger sammen med selgeren, slik droppet er nå.
      medbonder: await medbondemerker(container, dropp.medbonder ?? []),
    },
    // Selgeren slik hun sto i profilen da kunden bestilte. Ordre fra før feltet fantes, har ikke mva_registrert, og
    // får det bonden har nå.
    selger: metadata.selger
      ? ({
          ...(metadata.selger as Selger),
          mva_registrert:
            typeof (metadata.selger as Partial<Selger>).mva_registrert === "boolean"
              ? (metadata.selger as Selger).mva_registrert
              : dropp.bonde?.mva_registrert === true,
        } as Selger)
      : null,
    // Fasen da kunden betalte, og fristen da (src/lib/kasse.ts). Ordre fra før dette ble lagret, regnes ut av
    // tidspunktet og fristen.
    fase: (metadata.fase === "sluttsalg" || metadata.fase === "ordinaer"
      ? metadata.fase
      : dropp.frist_at && new Date(ordre.created_at).getTime() > new Date(dropp.frist_at).getTime()
        ? "sluttsalg"
        : "ordinaer") as "ordinaer" | "sluttsalg",
    frist_at: typeof metadata.frist_at === "string" ? metadata.frist_at : dropp.frist_at ? new Date(dropp.frist_at).toISOString() : null,
    // Det kunden skrev i kassen til bonden.
    melding: typeof metadata.melding === "string" && metadata.melding.trim() ? metadata.melding.trim() : null,
    bonde: {
      bilde: dropp.bonde?.bilde ?? null,
      bilde_fokus: dropp.bonde?.bilde_fokus ?? null,
      bilde_zoom: dropp.bonde?.bilde_zoom ?? null,
      sprak: dropp.bonde?.sprak ?? "nb",
      // Kontoene som hører til bonden, som for de andre varslene til bonden. Uten konto: e-posten på profilen.
      eposter: (dropp.bonde?.customers ?? []).flatMap((k) => (k?.email ? [k.email] : [])),
      epost: dropp.bonde?.epost ?? null,
    },
  }
}

export type Ordre = NonNullable<Awaited<ReturnType<typeof lesOrdre>>>

const avrundet = (belop: number) => Math.round(belop * 100) / 100

// BESTILLINGEN slik kunden ser den: én bestilling per dropp, med tilleggene foldet inn (src/lib/tillegg.ts).
// order_id kan være bestillingen eller et av tilleggene. Linjene og summene er lagt sammen, og tilleggene står for
// seg i feltet tillegg. Refunderte tillegg er ikke med.
export async function lesBestilling(container: MedusaContainer, order_id: string): Promise<Ordre | null> {
  const pakke = await lesPakke(container, order_id)
  const hoved = pakke ? await lesOrdre(container, pakke.hoved.id) : null
  if (!pakke || !hoved) {
    return null
  }
  const deler: Ordre[] = []
  for (const t of pakke.tillegg) {
    const del = await lesOrdre(container, t.id)
    if (del) {
      deler.push(del)
    }
  }
  const linjer = hoved.linjer.map((l) => ({ ...l }))
  for (const linje of deler.flatMap((d) => d.linjer)) {
    const samme = linjer.find((l) => l.vare_id === linje.vare_id && l.navn === linje.navn && l.type === linje.type)
    if (samme) {
      samme.antall += linje.antall
      samme.plugger += linje.plugger
      samme.sum = avrundet(samme.sum + linje.sum)
    } else {
      linjer.push({ ...linje })
    }
  }
  const alle = [hoved, ...deler]
  const sum = (felt: keyof Ordre["sum"]) => avrundet(alle.reduce((s, o) => s + o.sum[felt], 0))
  return {
    ...hoved,
    linjer,
    plugger: linjer.reduce((s, l) => s + l.plugger, 0),
    sum: { varer: sum("varer"), rabatt: sum("rabatt"), frakt: sum("frakt"), mva: sum("mva"), total: sum("total") },
    test: alle.some((o) => o.test),
    // Rabattrinnet kan være et annet i et tillegg enn i bestillingen, for et tillegg regnes med pluggene som alt er
    // kjøpt. Da finnes det ikke én prosent for hele bestillingen, og mengderabatten står uten prosent.
    mengderabatt:
      hoved.mengderabatt && alle.every((o) => o.mengderabatt?.prosent === hoved.mengderabatt?.prosent)
        ? { ...hoved.mengderabatt, belop: avrundet(alle.reduce((s, o) => s + (o.mengderabatt?.belop ?? 0), 0)) }
        : null,
    // En rabattkode kan stå på bestillingen og på tilleggene. Samme kode legges sammen, og ulike koder står hver
    // for seg, så ingen av dem blir regnet som mengderabatt.
    rabattkoder: alle
      .flatMap((o) => o.rabattkoder)
      .reduce<Ordre["rabattkoder"]>((koder, k) => {
        const samme = koder.find((x) => x.kode === k.kode)
        if (samme) samme.belop = avrundet(samme.belop + k.belop)
        else koder.push({ ...k })
        return koder
      }, []),
    // Hvert tillegg med sin egen betaling: det kan være betalt med et annet kort.
    tillegg: deler.map((d) => ({
      id: d.id,
      nummer: d.nummer,
      lagt_inn: d.lagt_inn,
      plugger: d.plugger,
      total: d.sum.total,
      betaling: d.betaling,
    })),
    kan_legge_til: hoved.status === "betalt" && hoved.dropp_apent && !hoved.tillegg_til,
  }
}

// Kunden ser kortet, ikke andelen vår av betalingen.
const utenAndel = (b: Betalingsmate | null) =>
  b?.mate === "kort" ? { mate: b.mate, merke: b.merke, siste4: b.siste4, lommebok: b.lommebok, test: b.test } : b

// Kvitteringen i butikken: det kunden selv har skrevet og kjøpt. Ingen e-poster til bonden.
export const tilKvittering = (o: Ordre) => ({
  id: o.id,
  nummer: o.nummer,
  epost: o.epost,
  lagt_inn: o.lagt_inn,
  test: o.test,
  betaling: utenAndel(o.betaling),
  rabattkoder: o.rabattkoder,
  // Fasen og fristen da kunden betalte: om bestillingen kan avbestilles gratis til fristen, eller er bindende.
  fase: o.fase,
  frist_at: o.frist_at,
  status: o.status,
  sporingsnummer: o.sporingsnummer,
  henting: o.henting ? stedet(o.henting) : null,
  hentet_at: o.hentet_at,
  linjer: o.linjer,
  plugger: o.plugger,
  sum: o.sum,
  tillegg: o.tillegg.map((t) => ({
    nummer: t.nummer,
    lagt_inn: t.lagt_inn,
    plugger: t.plugger,
    total: t.total,
    betaling: utenAndel(t.betaling),
  })),
  kan_legge_til: o.kan_legge_til,
  droppvarsel: o.droppvarsel,
  adresse: o.adresse,
  dropp: o.dropp,
  selger: o.selger,
  bonde: { bilde: o.bonde.bilde, bilde_fokus: o.bonde.bilde_fokus, bilde_zoom: o.bonde.bilde_zoom },
  vilkar: o.vilkar,
})

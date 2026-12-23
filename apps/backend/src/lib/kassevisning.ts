import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError } from "@medusajs/framework/utils"
import { kanBestilles, lesBrettgrunnlag, tilBrett } from "./brett"
import { lesMedbonderI } from "./medbonde"
import { MANUELL_BETALING, type Selger } from "./kasse"
import { type Raordre, statusFor, tilBondeordre, tilleggTil } from "./ordre"
import { feil } from "./tekster"
import { finnApenBestilling, lesPakke } from "./tillegg"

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
      "shipping_address.*", "shipping_methods.id", "shipping_methods.shipping_option_id",
      "payment_collection.payment_sessions.provider_id",
      "dropp.navn", "dropp.sendes",
      "dropp.bonde.handle", "dropp.bonde.merke", "dropp.bonde.navn", "dropp.bonde.sted",
      "dropp.bonde.bilde", "dropp.bonde.bilde_fokus", "dropp.bonde.bilde_zoom",
      "dropp.bonde.firmanavn", "dropp.bonde.orgnr", "dropp.bonde.poststed", "dropp.bonde.epost",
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
  return {
    brett: tilBrett(g),
    // Bestillingen brettet legges til på. Da er adressen bestillingens, og det er ingen ny frakt.
    tillegg: g.tillegg ? { nummer: g.tillegg.nummer } : null,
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
    klar: !!(adresse && kurv.email && (g.tillegg || (!stengt && (kurv.shipping_methods ?? []).length))),
    region_id: kurv.region_id,
    sum: summer(kurv),
    betaling: (kurv.payment_collection?.payment_sessions ?? [])[0]?.provider_id ?? null,
  }
}

// Én ordre slik kvitteringen og e-postene viser den. Gir null når ordren ikke er et brett. Er ordren et tillegg til
// en bestilling, er dette tillegget alene. Bestillingen med tilleggene foldet inn gir lesBestilling.
export async function lesOrdre(container: MedusaContainer, order_id: string) {
  const { data: ordrer } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "order",
    fields: [
      "id", "display_id", "email", "created_at", "customer_id", "metadata", "status",
      "fulfillments.id", "fulfillments.shipped_at", "fulfillments.canceled_at", "fulfillments.labels.tracking_number",
      "payment_collections.status",
      "original_item_total", "item_total", "shipping_total", "tax_total", "total",
      "items.id", "items.product_id", "items.product_title", "items.title", "items.quantity", "items.original_total",
      "shipping_address.*",
      "payment_collections.payments.provider_id",
      "dropp.id", "dropp.handle", "dropp.navn", "dropp.sendes", "dropp.status", "dropp.frist_at",
      "dropp.varer.id", "dropp.varer.type", "dropp.varer.innhold.antall", "dropp.varer.product.id",
      "dropp.bonde.handle", "dropp.bonde.merke", "dropp.bonde.sprak", "dropp.bonde.epost",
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
  const leverandorer = (ordre.payment_collections ?? []).flatMap((pc) =>
    (pc?.payments ?? []).flatMap((p) => (p?.provider_id ? [p.provider_id] : []))
  )
  return {
    id: ordre.id,
    nummer: String(ordre.display_id ?? ""),
    epost: ordre.email ?? null,
    lagt_inn: ordre.created_at,
    customer_id: ordre.customer_id ?? null,
    // Bestillingen denne ordren er et tillegg til, og tilleggene som er foldet inn (bare fra lesBestilling).
    tillegg_til: tilleggTil(metadata),
    tillegg: [] as { id: string; nummer: string; lagt_inn: Date | string; plugger: number; total: number }[],
    // Droppet er åpent og bestillingen er ikke pakket: kunden kan legge til flere plugger uten ny frakt.
    kan_legge_til: false,
    dropp_apent: kanBestilles({ status: dropp.status ?? "", frist_at: dropp.frist_at ?? null }),
    // Kunden har sagt ja til e-post om at det er kommet mer i droppet, og om at det snart stenger.
    droppvarsel: metadata.droppvarsel === true,
    sprak: typeof metadata.sprak === "string" ? metadata.sprak : "nb",
    nokkel: typeof metadata.kvittering_nokkel === "string" ? metadata.kvittering_nokkel : null,
    vilkar: {
      versjon: typeof metadata.vilkar === "string" ? metadata.vilkar : null,
      godtatt_at: typeof metadata.vilkar_godtatt_at === "string" ? metadata.vilkar_godtatt_at : null,
    },
    // Medusas testbetaling: ingen penger er trukket.
    test: leverandorer.includes(MANUELL_BETALING),
    // Betalt, pakket, sendt eller refundert, og sporingen når bonden har sendt (src/lib/ordre.ts).
    status: statusFor(ordre as Raordre),
    sporingsnummer: tilBondeordre(ordre as Raordre, []).sporingsnummer,
    linjer,
    plugger: linjer.reduce((sum, l) => sum + l.plugger, 0),
    sum: summer(ordre),
    adresse: tilAdresse(ordre.shipping_address),
    dropp: {
      handle: dropp.handle ?? "",
      navn: dropp.navn ?? "",
      sendes: dropp.sendes ?? "",
      frist_at: dropp.frist_at ?? null,
      // Bøndene som selger sammen med selgeren, slik droppet er nå.
      medbonder: await medbondemerker(container, dropp.medbonder ?? []),
    },
    // Selgeren slik hun sto i profilen da kunden bestilte.
    selger: (metadata.selger ?? null) as Selger | null,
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
    tillegg: deler.map((d) => ({ id: d.id, nummer: d.nummer, lagt_inn: d.lagt_inn, plugger: d.plugger, total: d.sum.total })),
    kan_legge_til: hoved.status === "betalt" && hoved.dropp_apent && !hoved.tillegg_til,
  }
}

// Kvitteringen i butikken: det kunden selv har skrevet og kjøpt. Ingen e-poster til bonden.
export const tilKvittering = (o: Ordre) => ({
  id: o.id,
  nummer: o.nummer,
  epost: o.epost,
  lagt_inn: o.lagt_inn,
  test: o.test,
  status: o.status,
  sporingsnummer: o.sporingsnummer,
  linjer: o.linjer,
  plugger: o.plugger,
  sum: o.sum,
  tillegg: o.tillegg.map((t) => ({ nummer: t.nummer, lagt_inn: t.lagt_inn, plugger: t.plugger, total: t.total })),
  kan_legge_til: o.kan_legge_til,
  droppvarsel: o.droppvarsel,
  adresse: o.adresse,
  dropp: o.dropp,
  selger: o.selger,
  bonde: { bilde: o.bonde.bilde, bilde_fokus: o.bonde.bilde_fokus, bilde_zoom: o.bonde.bilde_zoom },
  vilkar: o.vilkar,
})

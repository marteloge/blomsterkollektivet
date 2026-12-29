import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError } from "@medusajs/framework/utils"
import { type Henting, hentestedIdForOrdre, lesHentestederMedId, tilHenting } from "./hentested"
import { lesMedbondekart, medbonderI } from "./medbonde"
import { kortbetaling, REFUSJONSFELT } from "./refusjon"
import { feil } from "./tekster"

// BESTILLINGENE I ET DROPP, slik bonden ser dem i Bakrommet og gjennom API-et (docs/api-og-mcp.md, «Ordre og
// pakkeliste»). Bonden eier en ordre gjennom droppet (dropp-ordre og bonde-dropp). Tilgangen sjekkes alltid den veien,
// aldri med et id fra den som spør. Kundens e-post er aldri med. Bare bestillinger fra de siste 13 månedene.
//
// Statusen er Medusas: «pakket» er en forsendelse (fulfillment) som er laget, «sendt» en forsendelse som er sendt
// (shipment), «refundert» en betaling som er betalt helt tilbake eller en ordre som er avbestilt. Ellers «betalt».
// En bestilling som er delvis betalt tilbake, er fortsatt «betalt» og skal pakkes.
//
// En kunde har én bestilling per dropp. Legger hun til plugger senere, er tillegget en egen ordre i Medusa som peker
// på bestillingen (metadata.tillegg_til, se src/lib/tillegg.ts). Her foldes tilleggene inn i bestillingen, så bonden
// og kunden ser én bestilling og én pakke: linjene og summen er lagt sammen, og tilleggene står i feltet tillegg.
//
// HENT SELV (src/lib/hentested.ts). En bestilling som hentes, har hentestedet i feltet henting, og adressen er
// stedets. Statusene er de samme: «sendt» er da «klar til henting» (en forsendelse uten sporingsnummer), og hentet_at
// er satt når bonden har merket den hentet (Medusas delivered_at). Utbetalingen og vurderingene følger «sendt» som før.

export const ORDRESTATUSER = ["betalt", "pakket", "sendt", "refundert"] as const
export type Ordrestatus = (typeof ORDRESTATUSER)[number]

const MANEDER = 13
const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

export const eldsteOrdre = (na = new Date()) => {
  const fra = new Date(na)
  fra.setMonth(fra.getMonth() - MANEDER)
  return fra
}

// Det statusFor trenger om betalingen. Medusa lar betalingen stå som «completed» når alt er betalt tilbake («Refund» i
// Medusa-admin og «Betal tilbake» i Bakrommet), så beløpene må med.
export const BETALINGSSTATUSFELT = [
  "payment_collections.status", "payment_collections.captured_amount", "payment_collections.refunded_amount",
]

const ORDREFELT = [
  "id", "display_id", "created_at", "status", "metadata", "total",
  "items.id", "items.product_id", "items.product_title", "items.title", "items.quantity",
  "shipping_address.first_name", "shipping_address.last_name", "shipping_address.address_1",
  "shipping_address.postal_code", "shipping_address.city", "shipping_address.phone",
  "fulfillments.id", "fulfillments.shipped_at", "fulfillments.canceled_at", "fulfillments.created_at",
  "fulfillments.delivered_at", "fulfillments.labels.tracking_number",
  ...BETALINGSSTATUSFELT,
  ...REFUSJONSFELT,
  "shipping_methods.data",
]

type Vare = { id: string; type: string; navn: string; product_id: string | null; innhold: { vare_id: string; antall: number }[] }

export type Bondeordre = {
  id: string
  nummer: number
  dato: string
  status: Ordrestatus
  linjer: { vare_id: string | null; navn: string; type: "sort" | "pakke"; antall: number; plugger: number }[]
  plugger: number
  sum: number
  navn: string
  adresse: string
  postnummer: string
  poststed: string
  telefon: string | null
  melding: string | null
  sporingsnummer: string | null
  sendt_at: string | null
  // Hentestedet når kunden henter selv, ellers null. hentested_id står alltid, henting fylles av medHenting.
  hentested_id: string | null
  henting: Henting | null
  // Når bonden merket bestillingen som hentet. Bare for bestillinger som hentes.
  hentet_at: string | null
  // Bestillingen denne er et tillegg til. Null for en vanlig bestilling. Foldede lister har ingen slike.
  tillegg_til: string | null
  // Tilleggene som er foldet inn i bestillingen, eldste først. Linjene og summen over har dem med.
  tillegg: { id: string; nummer: number; dato: string; plugger: number; sum: number }[]
  // Kortbetalingene som er trukket, én per ordre i bestillingen (bestillingen og tilleggene, også et tillegg som er
  // betalt helt tilbake), i kroner. id er ordren, og den betales tilbake med POST /store/bonde/ordre/:id/refusjon.
  // andel er andelen vår av betalingen (0 når bonden ikke betaler andel). Tom uten kortbetaling.
  betalinger: { id: string; nummer: number; trukket: number; refundert: number; andel: number }[]
}

// Bestillingen en ordre er et tillegg til (metadata.tillegg_til), eller null.
export const tilleggTil = (metadata: unknown) => {
  const til = (metadata as { tillegg_til?: unknown } | null | undefined)?.tillegg_til
  return typeof til === "string" && til ? til : null
}

// Ordren slik query.graph gir den med ORDREFELT. Typene fra Medusa kjenner ikke lenkene og de beregnede feltene.
export type Raordre = Record<string, unknown> & {
  id: string
  items?: ({ id: string; product_id?: string | null; product_title?: string | null; title?: string | null; quantity?: unknown } | null)[] | null
  fulfillments?: ({
    id: string
    shipped_at?: unknown
    canceled_at?: unknown
    delivered_at?: unknown
    labels?: ({ tracking_number?: string | null } | null)[] | null
  } | null)[] | null
}

const aktive = (o: Raordre) => (o.fulfillments ?? []).flatMap((f) => (f && !f.canceled_at ? [f] : []))

type Betalingsstatus = { status?: string; captured_amount?: unknown; refunded_amount?: unknown } | null

// Alt som er trukket, er betalt tilbake. Regnes i øre, så 529,35 og 529,35 er like.
const heltTilbake = (b: Betalingsstatus) => {
  const trukket = Math.round(tall(b?.captured_amount) * 100)
  return trukket > 0 && Math.round(tall(b?.refunded_amount) * 100) >= trukket
}

export function statusFor(o: Raordre): Ordrestatus {
  const betalinger = (o.payment_collections ?? []) as Betalingsstatus[]
  if (
    o.status === "canceled" ||
    betalinger.some((b) => b?.status === "refunded" || b?.status === "canceled" || heltTilbake(b))
  ) {
    return "refundert"
  }
  const forsendelser = aktive(o)
  if (forsendelser.some((f) => f.shipped_at)) {
    return "sendt"
  }
  return forsendelser.length ? "pakket" : "betalt"
}

export function tilBondeordre(o: Raordre, varer: Vare[]): Bondeordre {
  const a = (o.shipping_address ?? {}) as Record<string, string | null>
  const metadata = (o.metadata ?? {}) as Record<string, unknown>
  const linjer = (o.items ?? []).flatMap((item) => {
    if (!item) {
      return []
    }
    const vare = varer.find((v) => v.product_id === item.product_id)
    const antall = tall(item.quantity)
    const iPakken = (vare?.innhold ?? []).reduce((sum, i) => sum + i.antall, 0)
    const type = vare?.type === "pakke" ? ("pakke" as const) : ("sort" as const)
    return [
      {
        vare_id: vare?.id ?? null,
        navn: item.product_title || item.title || "",
        type,
        antall,
        plugger: type === "pakke" ? antall * iPakken : antall,
      },
    ]
  })
  const sendt = aktive(o).find((f) => f.shipped_at)
  const hentet = aktive(o).find((f) => f.delivered_at)
  const sporing = aktive(o)
    .flatMap((f) => f.labels ?? [])
    .find((l) => l?.tracking_number)?.tracking_number
  const kort = kortbetaling(o)
  return {
    id: o.id,
    nummer: Number(o.display_id),
    dato: new Date(o.created_at as string).toISOString(),
    status: statusFor(o),
    linjer,
    plugger: linjer.reduce((sum, l) => sum + l.plugger, 0),
    sum: tall(o.total),
    navn: [a.first_name, a.last_name].filter(Boolean).join(" "),
    adresse: a.address_1 ?? "",
    postnummer: a.postal_code ?? "",
    poststed: a.city ?? "",
    telefon: a.phone ?? null,
    melding: typeof metadata.melding === "string" && metadata.melding ? metadata.melding : null,
    sporingsnummer: sporing || null,
    sendt_at: sendt ? new Date(sendt.shipped_at as string).toISOString() : null,
    hentested_id: hentestedIdForOrdre(o),
    henting: null,
    hentet_at: hentet ? new Date(hentet.delivered_at as string).toISOString() : null,
    tillegg_til: tilleggTil(metadata),
    tillegg: [],
    betalinger: kort
      ? [{ id: o.id, nummer: Number(o.display_id), trukket: kort.trukket_ore / 100, refundert: kort.refundert_ore / 100, andel: kort.avgift_ore / 100 }]
      : [],
  }
}

// Fyller inn hentestedet på bestillingene som hentes, med ett oppslag for hele listen.
export async function medHenting<T extends Pick<Bondeordre, "hentested_id" | "henting">>(
  container: MedusaContainer,
  ordre: T[]
): Promise<T[]> {
  const steder = await lesHentestederMedId(container, ordre.flatMap((o) => (o.hentested_id ? [o.hentested_id] : [])))
  const kart = new Map(steder.map((h) => [h.id, tilHenting(h)]))
  return ordre.map((o) => ({ ...o, henting: (o.hentested_id && kart.get(o.hentested_id)) || null }))
}

// Folder tilleggene inn i bestillingene de hører til. Et refundert tillegg er ikke med i pakken og tas bort.
// Et tillegg uten bestillingen sin i listen, eller til en bestilling som er refundert, blir stående som det er:
// da er det betalt for noe som ikke har en pakke å ligge i, og bonden må se det.
export function foldTillegg(ordre: Bondeordre[]): Bondeordre[] {
  const hoved = new Map(ordre.filter((o) => !o.tillegg_til).map((o) => [o.id, { ...o, linjer: o.linjer.map((l) => ({ ...l })) }]))
  const lose: Bondeordre[] = []
  const tillegg = ordre.filter((o) => o.tillegg_til).sort((a, b) => a.dato.localeCompare(b.dato))
  for (const t of tillegg) {
    const h = hoved.get(t.tillegg_til!)
    // Betalingen følger tillegget dit det står: inn i bestillingen, også når tillegget er betalt helt tilbake.
    if (h && (t.status === "refundert" || h.status !== "refundert")) {
      h.betalinger = [...h.betalinger, ...t.betalinger]
    }
    if (t.status === "refundert" && h) {
      continue
    }
    if (!h || h.status === "refundert") {
      lose.push(t)
      continue
    }
    for (const linje of t.linjer) {
      const samme = h.linjer.find((l) => l.vare_id === linje.vare_id && l.navn === linje.navn && l.type === linje.type)
      if (samme) {
        samme.antall += linje.antall
        samme.plugger += linje.plugger
      } else {
        h.linjer.push({ ...linje })
      }
    }
    h.plugger += t.plugger
    h.sum = Math.round((h.sum + t.sum) * 100) / 100
    h.tillegg = [...h.tillegg, { id: t.id, nummer: t.nummer, dato: t.dato, plugger: t.plugger, sum: t.sum }]
  }
  return [...hoved.values(), ...lose]
}

const DROPPFELT = [
  "id", "handle", "navn", "sendes", "status", "bonde.id",
  "varer.id", "varer.type", "varer.product.id", "varer.product.title", "varer.innhold.vare_id", "varer.innhold.antall",
]

function varerI(dropp: Record<string, unknown>): Vare[] {
  return ((dropp.varer ?? []) as ({ id: string; type: string; product?: { id: string; title: string } | null; innhold?: ({ vare_id: string; antall: number } | null)[] } | null)[]).flatMap(
    (v) =>
      v
        ? [
            {
              id: v.id,
              type: v.type,
              navn: v.product?.title ?? "",
              product_id: v.product?.id ?? null,
              innhold: (v.innhold ?? []).flatMap((i) => (i ? [i] : [])),
            },
          ]
        : []
  )
}

export type Droppordre = {
  dropp: { id: string; handle: string; navn: string; sendes: string; status: string }
  ordre: Bondeordre[]
}

// Droppet med bestillingene, nyeste først. Droppet må høre til bonden, ellers «fant ikke».
export async function lesDroppordre(container: MedusaContainer, bonde_id: string, handle: string): Promise<Droppordre> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "dropp", fields: DROPPFELT, filters: { handle } })
  const dropp = data[0] as Record<string, unknown> & { id: string; bonde?: { id: string } | null }
  if (!dropp || dropp.bonde?.id !== bonde_id) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
  }
  const { data: lenker } = await query.graph({
    entity: "dropp",
    fields: ["orders.id"],
    filters: { id: dropp.id },
  })
  const ider = ((lenker[0]?.orders ?? []) as ({ id: string } | null)[]).flatMap((o) => (o ? [o.id] : []))
  const { data: ordrer } = ider.length
    ? await query.graph({
        entity: "order",
        fields: ORDREFELT,
        filters: { id: ider, created_at: { $gte: eldsteOrdre() } },
      })
    : { data: [] }
  const varer = varerI(dropp)
  return {
    dropp: {
      id: dropp.id,
      handle: dropp.handle as string,
      navn: dropp.navn as string,
      sendes: dropp.sendes as string,
      status: dropp.status as string,
    },
    ordre: (await medHenting(container, foldTillegg((ordrer as Raordre[]).map((o) => tilBondeordre(o, varer))))).sort((a, b) =>
      b.dato.localeCompare(a.dato)
    ),
  }
}

// Alle bondens dropp med bestillingene fra de siste 13 månedene, i to spørringer uansett hvor mange dropp hun har.
// Brukt av oversikten (lib/oversikt.ts). Varene er med, så pakkene kan deles opp i sorter (plukkliste).
export async function lesAlleDroppordre(container: MedusaContainer, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "bonde",
    fields: [...DROPPFELT.filter((f) => f !== "bonde.id"), "frist_at", "stenger_at", "orders.id"].map((f) => `dropps.${f}`),
    filters: { id: bonde_id },
  })
  const droppene = ((data[0]?.dropps ?? []) as (Record<string, unknown> & { id: string; orders?: ({ id: string } | null)[] } | null)[])
    .flatMap((d) => (d ? [d] : []))
  const ider = droppene.flatMap((d) => (d.orders ?? []).flatMap((o) => (o ? [o.id] : [])))
  const { data: ordrer } = ider.length
    ? await query.graph({
        entity: "order",
        fields: ORDREFELT,
        filters: { id: ider, created_at: { $gte: eldsteOrdre() } },
      })
    : { data: [] }
  const ordreFor = new Map((ordrer as Raordre[]).map((o) => [o.id, o]))
  return droppene.map((d) => {
    const varer = varerI(d)
    return {
      dropp: {
        id: d.id,
        handle: d.handle as string,
        navn: d.navn as string,
        sendes: d.sendes as string,
        status: d.status as string,
        frist_at: (d.frist_at as Date | string | null) ?? null,
        stenger_at: (d.stenger_at as Date | string | null) ?? null,
      },
      varer,
      ordre: foldTillegg(
        (d.orders ?? []).flatMap((o) => {
          const ra = o && ordreFor.get(o.id)
          return ra ? [tilBondeordre(ra, varer)] : []
        })
      ),
    }
  })
}

// Én bestilling, med droppet den hører til. Ordren må høre til et dropp bonden eier, og være fra de siste 13 månedene.
export async function lesEnOrdre(container: MedusaContainer, bonde_id: string, order_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "order",
    fields: [...ORDREFELT, ...DROPPFELT.map((f) => `dropp.${f}`), "items.quantity"],
    filters: { id: order_id },
  })
  const o = data[0] as (Raordre & { dropp?: Record<string, unknown> & { id: string; bonde?: { id: string } | null } }) | undefined
  if (!o?.dropp || o.dropp.bonde?.id !== bonde_id || new Date(o.created_at as string) < eldsteOrdre()) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  return {
    dropp: { id: o.dropp.id, handle: o.dropp.handle as string, navn: o.dropp.navn as string },
    ordre: (await medHenting(container, [tilBondeordre(o, varerI(o.dropp))]))[0],
    // Det Medusa trenger for å lage forsendelsen.
    varer: (o.items ?? []).flatMap((i) => (i ? [{ id: i.id, quantity: tall(i.quantity) }] : [])),
    forsendelse: aktive(o)[0]?.id ?? null,
  }
}

// KUNDENS EGNE BESTILLINGER fra dropp, nyeste først (Min side). Hun ser sine egne, uansett alder.
export async function lesKundeordre(container: MedusaContainer, kunde_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "order",
    fields: [...ORDREFELT, "dropp.handle", "dropp.navn", "dropp.sendes", "dropp.medbonder.bonde_id"],
    filters: { customer_id: kunde_id },
  })
  type Droppet = { handle: string; navn: string; sendes: string; medbonder?: ({ bonde_id: string } | null)[] | null }
  const ra = (data as (Raordre & { dropp?: Droppet | null })[]).filter((o) => o.dropp)
  const medbonde = await lesMedbondekart(container, ra.flatMap((o) => o.dropp!.medbonder ?? []))
  // Tilleggene er foldet inn i bestillingen de hører til, så listen har én rad per pakke.
  return (await medHenting(container, foldTillegg(ra.map((o) => tilBondeordre(o, [])))))
    .map((b) => {
      const o = ra.find((o) => o.id === b.id)!
      const selger = ((o.metadata ?? {}) as { selger?: { merke?: string } }).selger
      return {
        id: b.id,
        nummer: String(b.nummer),
        dato: b.dato,
        status: b.status,
        total: b.sum,
        plugger: b.plugger,
        dropp: { handle: o.dropp!.handle, navn: o.dropp!.navn, sendes: o.dropp!.sendes },
        merke: selger?.merke ?? "",
        // Bøndene som selger sammen med selgeren i droppet. «Scoop fra Blom i vase og Blomster i Byen».
        medbonder: medbonderI(medbonde, o.dropp!.medbonder ?? []).map((b) => b.merke),
        sporingsnummer: b.sporingsnummer,
        sendt_at: b.sendt_at,
        // Hentes den, er «sendt» klar til henting. Stedets navn og poststed, hentet når bonden har merket den.
        henting: b.henting ? { navn: b.henting.navn, poststed: b.henting.poststed } : null,
        hentet_at: b.hentet_at,
      }
    })
    .sort((a, b) => b.dato.localeCompare(a.dato))
}

// Telefonen til den som har hentet, står på hentelisten i to uker til, i tilfelle noe var galt. Så skjules den.
const TELEFON_ETTER_HENTET_DAGER = 14

// LISTEN FOR HENTESTEDET: det som skal hentes hos bonden, i ett dropp, også når droppet er en annen bondes. Tilgangen
// går gjennom hentestedet: bonden fra innloggingen må ha et sted i droppet, og være hovedbonden eller fortsatt
// medbonde. Hun ser nummeret, kundens navn og telefon, det som er i pakken og statusen. Ikke e-post, ikke betalingen
// og ikke beløp. Bare bestillinger fra de siste 13 månedene, som ellers.
export async function lesHenteliste(container: MedusaContainer, bonde_id: string, handle: string, na = new Date()) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "dropp",
    fields: [...DROPPFELT, "bonde.merke", "medbonder.bonde_id", "hentesteder.id", "hentesteder.bonde_id", "orders.id"],
    filters: { handle },
  })
  const dropp = data[0] as
    | (Record<string, unknown> & {
        id: string
        bonde?: { id: string; merke?: string } | null
        medbonder?: ({ bonde_id: string } | null)[]
        hentesteder?: ({ id: string; bonde_id: string } | null)[]
        orders?: ({ id: string } | null)[]
      })
    | undefined
  const mitt = (dropp?.hentesteder ?? []).find((h) => h?.bonde_id === bonde_id)
  const med = dropp?.bonde?.id === bonde_id || (dropp?.medbonder ?? []).some((m) => m?.bonde_id === bonde_id)
  if (!dropp || !mitt || !med) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
  }
  const ider = (dropp.orders ?? []).flatMap((o) => (o ? [o.id] : []))
  const { data: ordrer } = ider.length
    ? await query.graph({ entity: "order", fields: ORDREFELT, filters: { id: ider, created_at: { $gte: eldsteOrdre() } } })
    : { data: [] }
  // Et tillegg har samme hentested som bestillingen (kontrollerFrakt), så begge er med og foldes sammen.
  const varer = varerI(dropp)
  const her = foldTillegg((ordrer as Raordre[]).map((o) => tilBondeordre(o, varer)).filter((o) => o.hentested_id === mitt.id))
  const [sted] = await medHenting(container, [{ hentested_id: mitt.id, henting: null }])
  return {
    dropp: { id: dropp.id, handle: dropp.handle as string, navn: dropp.navn as string, sendes: dropp.sendes as string },
    hovedbonde: { merke: dropp.bonde?.merke ?? "", er_du: dropp.bonde?.id === bonde_id },
    hentested: sted.henting!,
    ordre: her
      .filter((o) => o.status !== "refundert")
      .sort((a, b) => a.nummer - b.nummer)
      .map((o) => ({
        id: o.id,
        nummer: o.nummer,
        status: o.status,
        navn: o.navn,
        telefon:
          o.hentet_at && na.getTime() - new Date(o.hentet_at).getTime() > TELEFON_ETTER_HENTET_DAGER * 86_400_000
            ? null
            : o.telefon,
        linjer: o.linjer.map((l) => ({ navn: l.navn, type: l.type, antall: l.antall, plugger: l.plugger })),
        plugger: o.plugger,
        sendt_at: o.sendt_at,
        hentet_at: o.hentet_at,
        tillegg: o.tillegg.map((t) => ({ nummer: t.nummer })),
      })),
  }
}

export type Henteliste = Awaited<ReturnType<typeof lesHenteliste>>

// PLUKKLISTEN: hver sort med antall plugger, pakkenes innhold regnet med. Totalt for bestillingene som ikke er
// refundert, og det som er igjen å pakke (status betalt).
export function plukkliste(d: Droppordre, varer?: Vare[]) {
  const rader = new Map<string, { navn: string; totalt: number; igjen: number }>()
  const legg = (navn: string, antall: number, igjen: boolean) => {
    const rad = rader.get(navn) ?? { navn, totalt: 0, igjen: 0 }
    rad.totalt += antall
    if (igjen) {
      rad.igjen += antall
    }
    rader.set(navn, rad)
  }
  for (const o of d.ordre.filter((o) => o.status !== "refundert")) {
    for (const l of o.linjer) {
      const pakke = l.type === "pakke" ? varer?.find((v) => v.id === l.vare_id) : undefined
      if (pakke) {
        for (const i of pakke.innhold) {
          legg(varer!.find((v) => v.id === i.vare_id)?.navn ?? i.vare_id, i.antall * l.antall, o.status === "betalt")
        }
      } else {
        legg(l.navn, l.plugger, o.status === "betalt")
      }
    }
  }
  return [...rader.values()].sort((a, b) => a.navn.localeCompare(b.navn, "nb"))
}

// PAKKELISTEN: hver bestilling som ikke er refundert, med adressen og det som skal i pakken, sortert på postnummer.
export const pakkeliste = (d: Droppordre) =>
  d.ordre
    .filter((o) => o.status !== "refundert")
    .sort((a, b) => a.postnummer.localeCompare(b.postnummer) || a.nummer - b.nummer)

// Plukk- og pakkelisten for droppet. Varene trengs for å dele pakkene opp i sorter.
export async function lesPakkeliste(container: MedusaContainer, bonde_id: string, handle: string) {
  const d = await lesDroppordre(container, bonde_id, handle)
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "dropp",
    fields: DROPPFELT,
    filters: { id: d.dropp.id },
  })
  return { dropp: d.dropp, plukkliste: plukkliste(d, varerI(data[0] as Record<string, unknown>)), pakkeliste: pakkeliste(d) }
}

export type Pakkeliste = Awaited<ReturnType<typeof lesPakkeliste>>

// CSV til regneark og etikettskriver: semikolon, og BOM så Excel leser æ, ø og å. En celle som begynner med
// =, +, - eller @, får en apostrof foran: navn, adresser og meldinger er skrevet av kunder og åpnes i et regneark.
const celle = (verdi: unknown) => {
  const tekst = verdi == null ? "" : String(verdi)
  const trygg = /^[=+\-@\t\r]/.test(tekst) ? `'${tekst}` : tekst
  return /[;"\n\r]/.test(trygg) ? `"${trygg.replace(/"/g, '""')}"` : trygg
}

export const csv = (rader: unknown[][]) => `\uFEFF${rader.map((rad) => rad.map(celle).join(";")).join("\r\n")}\r\n`

const varetekst = (o: Bondeordre) => o.linjer.map((l) => `${l.antall} × ${l.navn}`).join(", ")

export const ordreCsv = (ordre: Bondeordre[]) =>
  csv([
    [
      "nummer", "dato", "status", "varer", "plugger", "sum", "navn", "adresse", "postnummer", "poststed", "telefon", "melding",
      "sporingsnummer", "hentes_hos",
    ],
    ...ordre.map((o) => [
      o.nummer, o.dato.slice(0, 10), o.status, varetekst(o), o.plugger, o.sum.toFixed(2).replace(".", ","),
      o.navn, o.adresse, o.postnummer, o.poststed, o.telefon, o.melding, o.sporingsnummer, hentesHos(o),
    ]),
  ])

// «Blomster i Byen, Storgata 1, 4006 Stavanger» når kunden henter selv. Adressen i radene er da stedets.
const hentesHos = (o: Bondeordre) =>
  o.henting ? `${o.henting.navn}, ${o.henting.adresse}, ${o.henting.postnummer} ${o.henting.poststed}` : ""

export const pakkelisteCsv = (p: Pakkeliste) =>
  csv([
    [
      "liste", "postnummer", "nummer", "navn", "adresse", "poststed", "telefon", "varer", "plugger", "melding", "status", "sort",
      "totalt", "igjen", "hentes_hos",
    ],
    ...p.plukkliste.map((r) => ["plukk", "", "", "", "", "", "", "", "", "", "", r.navn, r.totalt, r.igjen, ""]),
    ...p.pakkeliste.map((o) => [
      "pakk", o.postnummer, o.nummer, o.navn, o.adresse, o.poststed, o.telefon, varetekst(o), o.plugger, o.melding, o.status, "", "", "",
      hentesHos(o),
    ]),
  ])

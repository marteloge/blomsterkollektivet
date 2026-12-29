import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError } from "@medusajs/framework/utils"
import { hentestedIdForOrdre } from "./hentested"
import { BETALINGSSTATUSFELT, foldTillegg, lesEnOrdre, type Ordrestatus, type Raordre, statusFor, tilleggTil } from "./ordre"
import { feil } from "./tekster"

// TILLEGG: i et dropp har en kunde én bestilling til én adresse. Vil hun ha flere plugger før droppet stenger, legger
// hun til på den bestillingen, uten ny frakt (docs/forste-dropp-betaling.md). I Medusa er tillegget en egen ordre med
// egen betaling, laget av et brett som peker på bestillingen med metadata.tillegg_til. Feltet følger brettet over på
// ordren. Bestillingen og tilleggene vises som én bestilling og sendes som én pakke (foldet i src/lib/ordre.ts og
// src/lib/kassevisning.ts).
//
// Metadata på en handlekurv kan settes av alle som har id-en, gjennom Medusas vanlige ruter. Derfor er tillegg_til
// aldri et bevis i seg selv: før brettet blir en ordre, kontrolleres det at e-posten og adressen på brettet er de
// samme som på bestillingen (kontrollerEnBestilling). Den som ikke har fått dem av oss, må kjenne begge fra før,
// og får da bare sendt og betalt planter til den som alt har bestilt.
//
// Hentes bestillingen (src/lib/hentested.ts), er adressen hentestedets, og tillegget hentes på samme sted, uten at
// kunden velger på nytt: fraktlinjen på tillegget får bestillingens hentested_id (src/workflows/kasse/tillegg.ts), og
// kontrollerFrakt krever det.

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

const FELT = [
  "id", "display_id", "email", "customer_id", "customer.has_account", "metadata", "status", "created_at",
  "fulfillments.id", "fulfillments.shipped_at", "fulfillments.canceled_at",
  ...BETALINGSSTATUSFELT,
  "items.product_id", "items.quantity",
  "shipping_address.first_name", "shipping_address.last_name", "shipping_address.address_1",
  "shipping_address.postal_code", "shipping_address.city", "shipping_address.phone",
  "shipping_methods.data",
  "dropp.id",
]

export type Adresse = {
  first_name: string
  last_name: string
  address_1: string
  postal_code: string
  city: string
  phone: string | null
}

export type Kundeordre = {
  id: string
  nummer: number
  // Når bestillingen ble lagt inn.
  lagt_inn: Date | string
  epost: string | null
  kunde_id: string | null
  har_konto: boolean
  status: Ordrestatus
  // Bestillingen dette er et tillegg til. Null for en vanlig bestilling.
  tillegg_til: string | null
  dropp_id: string | null
  nokkel: string | null
  adresse: Adresse
  // Hentestedet bestillingen hentes på. Null når den sendes.
  hentested_id: string | null
  linjer: { product_id: string | null; antall: number }[]
  // Når vi sist sendte lenken til å legge til (sendTilleggslenke), så adressen ikke kan fylles med e-post.
  lenke_sendt_at: string | null
}

const renset = (t: unknown) => (typeof t === "string" ? t.trim() : "")

export const tilAdresse = (a: unknown): Adresse => {
  const r = (a ?? {}) as Record<string, unknown>
  return {
    first_name: renset(r.first_name),
    last_name: renset(r.last_name),
    address_1: renset(r.address_1),
    postal_code: renset(r.postal_code),
    city: renset(r.city),
    phone: renset(r.phone) || null,
  }
}

export const sammeAdresse = (a: Adresse, b: Adresse) =>
  (["first_name", "last_name", "address_1", "postal_code", "city"] as const).every((felt) => a[felt] === b[felt]) &&
  (a.phone ?? "") === (b.phone ?? "")

export const sammeEpost = (a: string | null | undefined, b: string | null | undefined) =>
  !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase()

type Ra = Raordre & {
  email?: string | null
  customer_id?: string | null
  customer?: { has_account?: boolean } | null
  dropp?: { id: string } | null
}

function tilKundeordre(o: Ra): Kundeordre {
  const metadata = (o.metadata ?? {}) as Record<string, unknown>
  return {
    id: o.id,
    nummer: Number(o.display_id),
    lagt_inn: o.created_at as Date | string,
    epost: o.email ?? null,
    kunde_id: o.customer_id ?? null,
    har_konto: !!o.customer?.has_account,
    status: statusFor(o),
    tillegg_til: tilleggTil(metadata),
    dropp_id: o.dropp?.id ?? null,
    nokkel: typeof metadata.kvittering_nokkel === "string" ? metadata.kvittering_nokkel : null,
    adresse: tilAdresse(o.shipping_address),
    hentested_id: hentestedIdForOrdre(o),
    linjer: (o.items ?? []).flatMap((i) => (i ? [{ product_id: i.product_id ?? null, antall: tall(i.quantity) }] : [])),
    lenke_sendt_at: typeof metadata.tilleggslenke_sendt_at === "string" ? metadata.tilleggslenke_sendt_at : null,
  }
}

export type Hvem = { epost?: string | null; kunde_id?: string | null }

// Alle bestillingene i droppet fra denne e-posten eller denne kontoen, eldste først. Tillegg er med.
export async function lesKundensOrdre(container: MedusaContainer, dropp_id: string, hvem: Hvem): Promise<Kundeordre[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const epost = hvem.epost?.trim().toLowerCase()
  const funnet = new Map<string, Ra>()
  // Kassen lagrer e-posten med små bokstaver (src/workflows/kasse/skjema.ts), og kontoene har det fra før.
  for (const filters of [epost ? { email: epost } : null, hvem.kunde_id ? { customer_id: hvem.kunde_id } : null]) {
    if (!filters) {
      continue
    }
    const { data } = await query.graph({ entity: "order", fields: FELT, filters })
    for (const o of data as Ra[]) {
      funnet.set(o.id, o)
    }
  }
  return [...funnet.values()]
    .filter((o) => o.dropp?.id === dropp_id)
    .map(tilKundeordre)
    .sort((a, b) => a.nummer - b.nummer)
}

// Bestillingen kunden kan legge til på: betalt, og verken pakket, sendt eller refundert. Er den pakket eller sendt,
// er pakken lukket, og et nytt kjøp er en ny bestilling med egen frakt.
export async function finnApenBestilling(container: MedusaContainer, dropp_id: string, hvem: Hvem) {
  if (!hvem.epost && !hvem.kunde_id) {
    return null
  }
  const ordre = await lesKundensOrdre(container, dropp_id, hvem)
  return ordre.find((o) => !o.tillegg_til && o.status === "betalt") ?? null
}

export type Pakke = { hoved: Kundeordre; tillegg: Kundeordre[] }

// Én ordre, uansett om den er en bestilling eller et tillegg.
export async function lesKundeordreMedId(container: MedusaContainer, order_id: string): Promise<Kundeordre | null> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "order",
    fields: FELT,
    filters: { id: order_id },
  })
  return data[0] ? tilKundeordre(data[0] as Ra) : null
}

// Bestillingen med tilleggene som ikke er refundert. order_id kan være bestillingen eller et av tilleggene.
// Tilleggene har alltid samme e-post som bestillingen, så de finnes med den.
export async function lesPakke(container: MedusaContainer, order_id: string): Promise<Pakke | null> {
  const ordre = await lesKundeordreMedId(container, order_id)
  if (!ordre?.dropp_id) {
    return null
  }
  const peker = ordre.tillegg_til ? await lesKundeordreMedId(container, ordre.tillegg_til) : null
  // Et tillegg til en bestilling som er refundert eller borte, står alene: det er sin egen pakke (som i foldTillegg
  // i src/lib/ordre.ts). Det kan ikke legges til på. En refundert bestilling har heller ingen tillegg i pakken.
  if (ordre.tillegg_til && (!peker || peker.status === "refundert")) {
    return { hoved: ordre, tillegg: [] }
  }
  const hoved = peker ?? ordre
  if (hoved.tillegg_til || hoved.dropp_id !== ordre.dropp_id) {
    return null
  }
  if (hoved.status === "refundert") {
    return { hoved, tillegg: [] }
  }
  const alle = await lesKundensOrdre(container, hoved.dropp_id, { epost: hoved.epost, kunde_id: hoved.kunde_id })
  return { hoved, tillegg: alle.filter((o) => o.tillegg_til === hoved.id && o.status !== "refundert") }
}

// FOR BONDEN: bestillingen med tilleggene foldet inn, og det Medusa trenger for å pakke og sende hver ordre i pakken.
// Bonden pakker og sender hele pakken på én gang (src/workflows/ordre/ordre.ts). Et tillegg kan ikke pakkes eller
// sendes for seg: er order_id et tillegg, sier svaret hvilken bestilling det hører til.
export async function lesEnPakke(container: MedusaContainer, bonde_id: string, order_id: string) {
  const en = await lesEnOrdre(container, bonde_id, order_id)
  if (en.ordre.tillegg_til) {
    const hoved = await lesKundeordreMedId(container, en.ordre.tillegg_til)
    // Er bestillingen refundert, står tillegget igjen alene, og pakkes og sendes som sin egen pakke.
    if (!hoved || hoved.status === "refundert") {
      return { ...en, ordre: { ...en.ordre, tillegg_til: null }, deler: [], tillegg_til_nummer: null }
    }
    return { ...en, deler: [], tillegg_til_nummer: hoved.nummer }
  }
  const pakke = await lesPakke(container, order_id)
  const deler = []
  for (const t of pakke?.tillegg ?? []) {
    deler.push(await lesEnOrdre(container, bonde_id, t.id))
  }
  return {
    dropp: en.dropp,
    ordre: foldTillegg([en.ordre, ...deler.map((d) => d.ordre)])[0],
    varer: en.varer,
    forsendelse: en.forsendelse,
    deler: deler.map((d) => ({
      id: d.ordre.id,
      status: d.ordre.status,
      varer: d.varer,
      forsendelse: d.forsendelse,
      hentet: !!d.ordre.hentet_at,
    })),
    tillegg_til_nummer: null,
  }
}

type Brettet = { dropp: { id: string }; tillegg_til: string | null }
type Kurven = { epost: string | null; kunde_id: string | null; adresse: Adresse }

// Siste kontroll før et brett blir en ordre, mens handlekurven og droppets lager er låst (kontrollerKasse i
// src/lib/kasse.ts). Et vanlig brett: kunden har ingen åpen bestilling i droppet fra før. Et tillegg: bestillingen
// finnes i samme dropp, er betalt og ikke pakket, og e-posten og adressen er de samme. Hører bestillingen til en
// konto, må brettet høre til den samme kontoen.
export async function kontrollerEnBestilling(container: MedusaContainer, g: Brettet, kurv: Kurven) {
  if (!g.tillegg_til) {
    // Hit kommer den som alt har vært gjennom adressen, og så bestilte fra en annen fane eller enhet. Ingen e-post
    // sendes herfra, så meldingen viser til kvitteringen.
    if (await finnApenBestilling(container, g.dropp.id, { epost: kurv.epost, kunde_id: kurv.kunde_id })) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.harBestillingAlt")
    }
    return
  }
  const hoved = await lesKundeordreMedId(container, g.tillegg_til)
  if (!hoved || hoved.tillegg_til || hoved.dropp_id !== g.dropp.id || hoved.status !== "betalt") {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.tilleggStengt")
  }
  // E-posten må være skrevet likt, også store og små bokstaver: tilleggene finnes igjen med bestillingens e-post
  // (lesPakke), og et tillegg med en annen skrivemåte ville ikke fulgt med når pakken pakkes og sendes.
  if (!hoved.epost || hoved.epost !== kurv.epost || !sammeAdresse(hoved.adresse, kurv.adresse)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.tilleggStemmerIkke")
  }
  if (hoved.har_konto && hoved.kunde_id !== kurv.kunde_id) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.tilleggLoggInn")
  }
}

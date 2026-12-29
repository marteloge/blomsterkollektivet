import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getVariantAvailability, MathBN, MedusaError } from "@medusajs/framework/utils"
import DroppvareProdukt from "../links/droppvare-produkt"
import { fase, kanBestilles } from "./fase"
import { tilleggTil } from "./ordre"
import { gyldigKode, type Kodegrunnlag, rabattPerKode, type Rabattkoderad } from "./rabattkode"
import { feil } from "./tekster"
import { lesPakke, sammeAdresse, sammeEpost, tilAdresse } from "./tillegg"

// BRETTET er kundens handlekurv i ett dropp. Her leses det, regnes ut og kontrolleres.
// Endringene gjøres i arbeidsflytene i src/workflows/brett.
//
// Rabatten: pluggene kunden har valgt selv, telles sammen på tvers av sorter. Antallet avgjør hvilket rabattrinn
// som gjelder. Pakker og sorter bonden har tatt ut av rabatten, teller ikke og får ikke avslag.
//
// Et brett kan være et tillegg til en bestilling kunden alt har i droppet (src/lib/tillegg.ts). Da er frakten 0 kr,
// og pluggene hun alt har kjøpt, teller med når rabattrinnet regnes ut. Rabatten gis bare på det nye.
//
// I sluttsalget kan kunden legge på bondens rabattkode (src/lib/rabattkode.ts). Den er en kampanje til, ved siden av
// rabattrinnets, og gjelder de samme sortene. Handlekurven har altså høyst to kampanjekoder: trinnets og rabattkoden.

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

type Trinn = { fra: number; prosent: number; kampanjekode: string }

// Trinnet som gjelder for så mange plugger, og det neste man kan nå.
export const trinnFor = <T extends { fra: number }>(rabattrinn: T[], teller: number): T | null =>
  rabattrinn.filter((trinn) => teller >= trinn.fra).sort((a, b) => b.fra - a.fra)[0] ?? null
export const nesteTrinn = <T extends { fra: number }>(rabattrinn: T[], teller: number): T | null =>
  rabattrinn.filter((trinn) => teller < trinn.fra).sort((a, b) => a.fra - b.fra)[0] ?? null

type Vare = {
  id: string
  type: "sort" | "pakke"
  navn: string
  med_i_rabatt: boolean
  product_id: string
  variant_id: string
  // Salgsenheten: en sort selges i hele enheter. Sortens egen, ellers droppets. En pakke selges én og én.
  enhet: number
  // For en pakke: hvor mange plugger av hver sort den inneholder.
  innhold: { vare_id: string; antall: number }[]
}

type Linje = { linje_id: string; vare: Vare; antall: number; sum: number; a_betale: number }

export type Brettgrunnlag = Kodegrunnlag & {
  id: string
  ferdig: boolean
  // Bestillingen brettet er et tillegg til, slik det står på handlekurven. Kan være satt av hvem som helst.
  tillegg_til: string | null
  // Bestillingen når den finnes i dette droppet, med pluggene i den som teller i rabatten, og når den ble lagt inn
  // (for rabattkoden som bare gjelder dem som alt har bestilt). Ellers null.
  tillegg: { ordre_id: string; nummer: number; tidligere: number; lagt_inn: Date | string } | null
  salgskanal_id: string | null
  sum: number
  a_betale: number
  dropp: {
    id: string
    handle: string
    navn: string
    status: string
    frist_at: Date | string | null
    stenger_at: Date | string | null
    frakt: number
    rabattrinn: Trinn[]
    // Alle rabattkodene bonden har laget i droppet, også de som er stoppet.
    rabattkoder: Rabattkoderad[]
    varer: Vare[]
  }
  linjer: Linje[]
  // Linjer som ikke er varer i droppet. Skal ikke forekomme.
  fremmede: number
  // Pluggene som er med i rabatten, trinnet de gir, og kodene som faktisk ligger på handlekurven.
  teller: number
  trinn: Trinn | null
  koder: string[]
  // Rabatten i kroner per kampanjekode, fra Medusas justeringer på linjene.
  rabatter: Record<string, number>
}

// Gir null hvis handlekurven ikke finnes, eller ikke er et brett i et dropp.
export async function lesBrettgrunnlag(container: MedusaContainer, cart_id: string): Promise<Brettgrunnlag | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: kurver } = await query.graph({
    entity: "cart",
    fields: [
      "id", "completed_at", "sales_channel_id", "item_total", "original_item_total", "metadata", "email",
      "items.id", "items.product_id", "items.quantity", "items.total", "items.original_total",
      "items.adjustments.code", "items.adjustments.amount",
      "shipping_address.first_name", "shipping_address.last_name", "shipping_address.address_1",
      "shipping_address.postal_code", "shipping_address.city", "shipping_address.phone",
      "promotions.code", "dropp.id",
    ],
    filters: { id: cart_id },
  })
  const kurv = kurver[0]
  if (!kurv?.dropp) {
    return null
  }

  const { data: droppene } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "handle", "navn", "status", "frist_at", "stenger_at", "enhet", "frakt",
      "rabattrinn.fra", "rabattrinn.prosent", "rabattrinn.kampanjekode",
      "rabattkoder.kode", "rabattkoder.prosent", "rabattkoder.hvem", "rabattkoder.stoppet_at", "rabattkoder.created_at",
      "varer.id", "varer.type", "varer.med_i_rabatt", "varer.enhet", "varer.innhold.vare_id", "varer.innhold.antall",
      "varer.product.id", "varer.product.title", "varer.product.variants.id",
    ],
    filters: { id: kurv.dropp.id },
  })
  const dropp = droppene[0]
  const varer: Vare[] = dropp.varer.flatMap((vare) =>
    vare?.product?.variants[0]
      ? [
          {
            id: vare.id,
            type: vare.type,
            navn: vare.product.title,
            med_i_rabatt: vare.med_i_rabatt,
            product_id: vare.product.id,
            variant_id: vare.product.variants[0].id,
            enhet: vare.type === "sort" ? (vare.enhet ?? dropp.enhet) : 1,
            innhold: vare.innhold.flatMap((linje) => (linje ? [{ vare_id: linje.vare_id, antall: linje.antall }] : [])),
          },
        ]
      : []
  )

  const linjer: Linje[] = []
  let fremmede = 0
  for (const item of kurv.items ?? []) {
    const vare = item && varer.find((v) => v.product_id === item.product_id)
    if (item && vare) {
      linjer.push({
        linje_id: item.id,
        vare,
        antall: tall(item.quantity),
        sum: tall(item.original_total),
        a_betale: tall(item.total),
      })
    } else {
      fremmede++
    }
  }

  const rabattrinn = dropp.rabattrinn.flatMap((trinn) => (trinn ? [trinn] : []))
  const tillegg_til = tilleggTil(kurv.metadata)
  const pakke = tillegg_til ? await lesPakke(container, tillegg_til) : null
  const iRabatt = (product_id: string | null) => varer.some((v) => v.product_id === product_id && v.type === "sort" && v.med_i_rabatt)
  // Brettet er et tillegg bare så lenge bestillingen kan legges til på, og e-posten og adressen er bestillingens.
  // Peker tillegg_til på noe annet (bestillingen er pakket eller refundert i mellomtiden, eller noen har skrevet en
  // annens ordre-id i feltet), er det et vanlig brett: med frakt, uten bestillingens nummer og plugger, og kassen
  // tar pekeren bort når adressen lagres (src/workflows/kasse/forbered-kasse.ts).
  const tillegg =
    pakke &&
    pakke.hoved.id === tillegg_til &&
    !pakke.hoved.tillegg_til &&
    pakke.hoved.dropp_id === dropp.id &&
    pakke.hoved.status === "betalt" &&
    sammeEpost(pakke.hoved.epost, kurv.email) &&
    sammeAdresse(pakke.hoved.adresse, tilAdresse(kurv.shipping_address))
      ? {
          ordre_id: pakke.hoved.id,
          nummer: pakke.hoved.nummer,
          lagt_inn: pakke.hoved.lagt_inn,
          tidligere: [pakke.hoved, ...pakke.tillegg]
            .flatMap((o) => o.linjer)
            .reduce((sum, l) => sum + (iRabatt(l.product_id) ? l.antall : 0), 0),
        }
      : null
  const teller =
    (tillegg?.tidligere ?? 0) +
    linjer.filter((linje) => linje.vare.type === "sort" && linje.vare.med_i_rabatt).reduce((sum, linje) => sum + linje.antall, 0)

  const metadata = (kurv.metadata ?? {}) as Record<string, unknown>

  return {
    id: kurv.id,
    ferdig: !!kurv.completed_at,
    tillegg_til,
    tillegg,
    rabattkode: typeof metadata.rabattkode === "string" && metadata.rabattkode ? metadata.rabattkode : null,
    salgskanal_id: kurv.sales_channel_id ?? null,
    sum: tall(kurv.original_item_total),
    a_betale: tall(kurv.item_total),
    dropp: {
      id: dropp.id,
      handle: dropp.handle,
      navn: dropp.navn,
      status: dropp.status,
      frist_at: dropp.frist_at,
      stenger_at: dropp.stenger_at,
      frakt: tall(dropp.frakt),
      rabattrinn,
      rabattkoder: dropp.rabattkoder.flatMap((kode) => (kode ? [kode] : [])),
      varer,
    },
    linjer,
    fremmede,
    teller,
    trinn: trinnFor(rabattrinn, teller),
    koder: (kurv.promotions ?? []).flatMap((kampanje) => (kampanje?.code ? [kampanje.code] : [])),
    rabatter: rabattPerKode(kurv.items ?? []),
  }
}

// Kampanjekodene handlekurven skal ha: rabattrinnets, og rabattkoden når den gjelder. Medusa hopper over en kode som
// ikke treffer noen linje, så uten sorter i rabatten på brettet (bare pakker, eller tomt) skal det ingen være.
export function riktigeKoder(g: Brettgrunnlag, na = Date.now()) {
  if (!g.linjer.some((linje) => linje.vare.type === "sort" && linje.vare.med_i_rabatt)) {
    return []
  }
  const kode = gyldigKode(g, na)
  return [...(g.trinn ? [g.trinn.kampanjekode] : []), ...(kode ? [kode.kode] : [])]
}

// Handlekurven har ikke de kodene den skal ha, og rabatten må regnes på nytt (src/workflows/brett).
export const feilKoder = (g: Brettgrunnlag, na = Date.now()) => {
  const riktige = riktigeKoder(g, na)
  return riktige.length !== g.koder.length || g.koder.some((kode) => !riktige.includes(kode))
}

// Brettet slik butikken får det. Navn og bilder har butikken fra droppet.
export function tilBrett(g: Brettgrunnlag) {
  const neste = nesteTrinn(g.dropp.rabattrinn, g.teller)
  const frakt = g.tillegg ? 0 : g.dropp.frakt
  const naa = fase(g.dropp)
  const kode = gyldigKode(g)
  const pluggerI = (linje: Linje) =>
    linje.vare.type === "sort" ? linje.antall : linje.antall * linje.vare.innhold.reduce((sum, i) => sum + i.antall, 0)
  return {
    id: g.id,
    dropp: g.dropp.handle,
    // ordinaer før fristen, sluttsalg etter (src/lib/fase.ts). I sluttsalget er bestillingen bindende med en gang.
    fase: naa,
    bindende: naa === "sluttsalg",
    linjer: g.linjer.map((linje) => ({
      vare_id: linje.vare.id,
      type: linje.vare.type,
      antall: linje.antall,
      plugger: pluggerI(linje),
      sum: linje.sum,
      a_betale: linje.a_betale,
    })),
    // Plugger kunden har valgt selv, og antall pakker.
    plugger: g.linjer.filter((l) => l.vare.type === "sort").reduce((sum, l) => sum + l.antall, 0),
    pakker: g.linjer.filter((l) => l.vare.type === "pakke").reduce((sum, l) => sum + l.antall, 0),
    // Bestillingen brettet legges til på. Da er det ingen ny frakt, og pluggene i den teller i rabatten.
    tillegg: g.tillegg ? { nummer: g.tillegg.nummer, plugger: g.tillegg.tidligere } : null,
    // Mengderabatten: bare rabattrinnets del av rabatten.
    rabatt: {
      teller: g.teller,
      prosent: g.trinn?.prosent ?? 0,
      belop: g.trinn ? g.rabatter[g.trinn.kampanjekode] ?? 0 : 0,
      neste: neste ? { fra: neste.fra, prosent: neste.prosent, mangler: neste.fra - g.teller } : null,
    },
    // Rabattkoden når den gjelder, med beløpet den gir på brettet. Den kommer på toppen av mengderabatten.
    rabattkode: kode ? { kode: kode.kode, prosent: kode.prosent, belop: g.rabatter[kode.kode] ?? 0 } : null,
    sum: g.sum,
    frakt,
    // Frakten er ikke lagt på handlekurven ennå. Det skjer i kassen.
    a_betale: Math.round((g.a_betale + (g.linjer.length ? frakt : 0)) * 100) / 100,
  }
}

export type Brett = ReturnType<typeof tilBrett>

// Hvor mange plugger av hver sort som er igjen å selge, etter vare.
export async function lesIgjen(container: MedusaContainer, g: Brettgrunnlag): Promise<Map<string, number>> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const sorter = g.dropp.varer.filter((vare) => vare.type === "sort")
  if (!g.salgskanal_id || !sorter.length) {
    return new Map()
  }
  const igjen = await getVariantAvailability(query, {
    variant_ids: sorter.map((vare) => vare.variant_id),
    sales_channel_id: g.salgskanal_id,
  })
  return new Map(sorter.map((vare) => [vare.id, igjen[vare.variant_id]?.availability ?? 0]))
}

// Hvor mange plugger av hver sort brettet bruker, når pakkenes innhold regnes med.
export function pluggerPerSort(linjer: { vare: Vare; antall: number }[]): Map<string, number> {
  const bruk = new Map<string, number>()
  const legg = (vare_id: string, antall: number) => bruk.set(vare_id, (bruk.get(vare_id) ?? 0) + antall)
  for (const linje of linjer) {
    if (linje.vare.type === "sort") {
      legg(linje.vare.id, linje.antall)
    } else {
      linje.vare.innhold.forEach((i) => legg(i.vare_id, i.antall * linje.antall))
    }
  }
  return bruk
}

// Kontrollen før et brett kan kjøpes. Brettet endres gjennom våre egne ruter, som holder reglene. Men handlekurven
// kan også nås gjennom Medusas vanlige ruter, så alt kontrolleres på nytt her.
export function kontrollerBrett(g: Brettgrunnlag) {
  if (!kanBestilles(g.dropp)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.ikkeApent")
  }
  if (g.fremmede) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.fremmedeVarer")
  }
  const skjev = g.linjer.find((linje) => linje.antall % linje.vare.enhet !== 0)
  if (skjev) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.heleEnheter", { vare: skjev.vare.navn, enhet: skjev.vare.enhet })
  }
  // Nøyaktig rabattrinnets kode og en gyldig rabattkode. En kode lagt på med Medusas egen rute stoppes her.
  if (feilKoder(g)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.feilRabatt")
  }
}

// En handlekurv som ikke er et brett, kan ikke inneholde varer fra et dropp. Da gjelder ingen av reglene over.
export async function kontrollerForKjop(container: MedusaContainer, cart_id: string) {
  const g = await lesBrettgrunnlag(container, cart_id)
  if (g) {
    return kontrollerBrett(g)
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: kurver } = await query.graph({
    entity: "cart",
    fields: ["items.product_id"],
    filters: { id: cart_id },
  })
  const produkter = (kurver[0]?.items ?? []).flatMap((item) => (item?.product_id ? [item.product_id] : []))
  if (!produkter.length) {
    return
  }
  const { data: droppvarer } = await query.graph({
    entity: DroppvareProdukt.entryPoint,
    fields: ["product_id"],
    filters: { product_id: produkter },
  })
  if (droppvarer.length) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.bareFraBrettet")
  }
}

import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getVariantAvailability, MathBN, QueryContext } from "@medusajs/framework/utils"
import PlantesortDroppvare from "../links/plantesort-droppvare"
import { kanBestilles } from "./brett"
import { SYNLIGE_DROPP } from "../modules/dropp/models/felles"
import { VALUTA } from "./butikk"

// DROPPENE slik butikken viser dem. Her leses det bare. Endringer gjøres i arbeidsflytene i src/workflows/dropp.

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

type Bildefelt = {
  url: string
  rolle: string
  alt: string | null
  kreditering: string | null
  rettighet: string
  ki_generert: boolean
  status: string
  rekkefolge: number
}

// Det butikken trenger for å vise et bilde: adressen, hvem som skal krediteres, og om det er laget med KI.
const bilde = (b: Bildefelt | undefined) =>
  b ? { url: b.url, alt: b.alt, kreditering: b.kreditering, rettighet: b.rettighet, ki_generert: b.ki_generert } : null
const bildeMedRolle = (bilder: (Bildefelt | null)[], rolle: string) =>
  bilde(
    bilder
      .flatMap((b) => (b?.status === "godkjent" && b.rolle === rolle ? [b] : []))
      .sort((a, b) => a.rekkefolge - b.rekkefolge)[0]
  )

const DROPPFELT = [
  "id", "handle", "navn", "ingress", "status", "apner_at", "frist_at", "sendes", "enhet", "frakt", "tagger", "levering",
  "toppbilde", "toppbilde_fokus", "toppbilde_speilet", "toppbilde_ki_generert",
  "rabattrinn.fra", "rabattrinn.prosent",
  "bonde.handle", "bonde.merke", "bonde.navn", "bonde.sted", "bonde.omtale",
  "bonde.bilde", "bonde.bilde_fokus", "bonde.bilde_zoom", "bonde.instagram",
  "varer.id", "varer.type", "varer.rekkefolge", "varer.med_i_rabatt",
  "varer.innhold.vare_id", "varer.innhold.antall",
  "varer.product.id",
  "varer.plantesort.handle", "varer.plantesort.navn", "varer.plantesort.fullt_navn", "varer.plantesort.farge",
  "varer.plantesort.art.handle", "varer.plantesort.art.latinsk_navn", "varer.plantesort.art.norsk_navn",
  "varer.plantesort.serie.navn", "varer.plantesort.serie.omtale",
  "varer.plantesort.bilder.*",
]

async function lesDroppene(container: MedusaContainer, filters: Record<string, unknown>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "dropp", fields: DROPPFELT, filters })
  return data
}

type Dropprad = Awaited<ReturnType<typeof lesDroppene>>[number]

const hode = (dropp: Dropprad) => ({
  handle: dropp.handle,
  navn: dropp.navn,
  ingress: dropp.ingress,
  status: dropp.status,
  apner_at: dropp.apner_at,
  frist_at: dropp.frist_at,
  sendes: dropp.sendes,
  tagger: dropp.tagger,
  levering: dropp.levering,
  bonde: dropp.bonde
    ? {
        handle: dropp.bonde.handle,
        merke: dropp.bonde.merke,
        navn: dropp.bonde.navn,
        sted: dropp.bonde.sted,
        omtale: dropp.bonde.omtale,
        bilde: dropp.bonde.bilde,
        bilde_fokus: dropp.bonde.bilde_fokus,
        bilde_zoom: dropp.bonde.bilde_zoom,
        instagram: dropp.bonde.instagram,
      }
    : null,
})

// Varene i droppet som har produktet sitt. En sort har i tillegg oppslaget i plantebiblioteket.
const varerI = (dropp: Dropprad) =>
  dropp.varer
    .flatMap((vare) => (vare?.product ? [{ ...vare, product: vare.product }] : []))
    .sort((a, b) => a.rekkefolge - b.rekkefolge)
const sortvarer = (dropp: Dropprad) =>
  varerI(dropp).flatMap((vare) =>
    vare.type === "sort" && vare.plantesort ? [{ ...vare, plantesort: vare.plantesort }] : []
  )

// Forsiden: droppene som er annonsert eller åpne, med blomsterhodene til sortene.
export async function lesDroppliste(container: MedusaContainer) {
  const droppene = await lesDroppene(container, { status: [...SYNLIGE_DROPP] })
  const rekkefolge = (dropp: Dropprad) => new Date(dropp.frist_at ?? dropp.apner_at ?? 8.64e15).getTime()
  return droppene
    .sort((a, b) => rekkefolge(a) - rekkefolge(b))
    .map((dropp) => ({
      ...hode(dropp),
      hoder: sortvarer(dropp).map((vare) => ({
        navn: vare.plantesort.navn,
        om: [vare.plantesort.serie?.navn, vare.plantesort.farge].filter(Boolean).join(" · "),
        portrett: bildeMedRolle(vare.plantesort.bilder, "portrett"),
      })),
    }))
}

// Droppsiden: droppet med sortene og pakkene, prisene og hvor mye som er igjen.
export async function lesDropp(container: MedusaContainer, handle: string, salgskanal_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [dropp] = await lesDroppene(container, { handle })
  if (!dropp) {
    return null
  }

  const varer = varerI(dropp)
  const { data: produkter } = await query.graph({
    entity: "product",
    fields: ["id", "title", "description", "variants.id", "variants.calculated_price.calculated_amount"],
    filters: { id: varer.map((vare) => vare.product.id) },
    context: { variants: { calculated_price: QueryContext({ currency_code: VALUTA }) } },
  })
  // Prisen regnes ut av Medusa og står ikke i typen til varianten.
  type Variant = { id: string; calculated_price?: { calculated_amount: BigNumberInput | null } | null }
  const produkt = new Map(produkter.map((p) => [p.id, p]))
  const variant = (vare: (typeof varer)[number]): Variant => produkt.get(vare.product.id)!.variants[0]
  const lager = await getVariantAvailability(query, {
    variant_ids: varer.map((vare) => variant(vare).id),
    sales_channel_id: salgskanal_id,
  })
  const pris = (vare: (typeof varer)[number]) => tall(variant(vare).calculated_price?.calculated_amount)
  const igjen = (vare: (typeof varer)[number]) => lager[variant(vare).id]?.availability ?? 0

  return {
    ...hode(dropp),
    kan_bestilles: kanBestilles(dropp),
    enhet: dropp.enhet,
    frakt: tall(dropp.frakt),
    toppbilde: dropp.toppbilde
      ? {
          url: dropp.toppbilde,
          fokus: dropp.toppbilde_fokus,
          speilet: dropp.toppbilde_speilet,
          ki_generert: dropp.toppbilde_ki_generert,
        }
      : null,
    rabattrinn: dropp.rabattrinn
      .flatMap((trinn) => (trinn ? [{ fra: trinn.fra, prosent: trinn.prosent }] : []))
      .sort((a, b) => a.fra - b.fra),
    sorter: sortvarer(dropp).map((vare) => ({
      id: vare.id,
      navn: vare.plantesort.navn,
      fullt_navn: vare.plantesort.fullt_navn,
      farge: vare.plantesort.farge,
      serie: vare.plantesort.serie?.navn ?? null,
      serieomtale: vare.plantesort.serie?.omtale ?? null,
      art: {
        handle: vare.plantesort.art.handle,
        latinsk_navn: vare.plantesort.art.latinsk_navn,
        norsk_navn: vare.plantesort.art.norsk_navn,
      },
      sort: vare.plantesort.handle,
      portrett: bildeMedRolle(vare.plantesort.bilder, "portrett"),
      stilker: bildeMedRolle(vare.plantesort.bilder, "stilker"),
      pris: pris(vare),
      igjen: igjen(vare),
      med_i_rabatt: vare.med_i_rabatt,
    })),
    pakker: varer
      .filter((vare) => vare.type === "pakke")
      .map((vare) => {
        const innhold = vare.innhold.flatMap((linje) => (linje ? [{ vare_id: linje.vare_id, antall: linje.antall }] : []))
        return {
          id: vare.id,
          navn: produkt.get(vare.product.id)!.title,
          tekst: produkt.get(vare.product.id)!.description,
          pris: pris(vare),
          plugger: innhold.reduce((sum, linje) => sum + linje.antall, 0),
          igjen: igjen(vare),
          innhold,
        }
      }),
  }
}

// Hvem som selger en sort: droppene sorten er med i, som er annonsert eller åpne.
export async function lesSelgesI(container: MedusaContainer, plantesort_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: lenker } = await query.graph({
    entity: PlantesortDroppvare.entryPoint,
    fields: ["droppvare_id"],
    filters: { plantesort_id },
  })
  if (!lenker.length) {
    return []
  }
  const { data: varer } = await query.graph({
    entity: "droppvare",
    fields: ["dropp_id"],
    filters: { id: lenker.map((lenke) => lenke.droppvare_id) },
  })
  const { data: droppene } = await query.graph({
    entity: "dropp",
    fields: ["handle", "navn", "status", "sendes", "frist_at", "apner_at", "bonde.handle", "bonde.merke"],
    filters: { id: varer.map((vare) => vare.dropp_id), status: [...SYNLIGE_DROPP] },
  })
  return droppene.map((dropp) => ({
    dropp: dropp.handle,
    navn: dropp.navn,
    status: dropp.status,
    sendes: dropp.sendes,
    frist_at: dropp.frist_at,
    apner_at: dropp.apner_at,
    bonde: dropp.bonde ? { handle: dropp.bonde.handle, merke: dropp.bonde.merke } : null,
  }))
}

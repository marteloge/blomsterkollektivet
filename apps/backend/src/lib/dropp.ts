import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getVariantAvailability, MathBN, QueryContext } from "@medusajs/framework/utils"
import PlantesortDroppvare from "../links/plantesort-droppvare"
import { sluttenAvDagen, sortnokkel, Utkast } from "../workflows/dropp/skjema"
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
  "bonde.bilde", "bonde.bilde_fokus", "bonde.bilde_zoom", "bonde.instagram", "bonde.facebook", "bonde.nettside",
  "medbonder.bonde_id",
  "varer.id", "varer.type", "varer.rekkefolge", "varer.med_i_rabatt",
  "varer.innhold.vare_id", "varer.innhold.antall",
  "varer.product.id",
  "varer.plantesort.handle", "varer.plantesort.navn", "varer.plantesort.fullt_navn", "varer.plantesort.farge",
  "varer.plantesort.art.handle", "varer.plantesort.art.latinsk_navn", "varer.plantesort.art.navn",
  "varer.plantesort.art.slekt.handle", "varer.plantesort.art.slekt.navn",
  "varer.plantesort.serie.navn", "varer.plantesort.serie.omtale",
  "varer.plantesort.bilder.*",
]

async function lesDroppene(container: MedusaContainer, filters: Record<string, unknown>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "dropp", fields: DROPPFELT, filters })
  return data
}

type Dropprad = Awaited<ReturnType<typeof lesDroppene>>[number]

// Det butikken viser om en bonde ved droppet: hvem, hvor, portrettet og lenkene.
const BONDEFELT = [
  "handle", "merke", "navn", "sted", "omtale", "bilde", "bilde_fokus", "bilde_zoom", "instagram", "facebook", "nettside",
] as const
type Bondefelt = Pick<NonNullable<Dropprad["bonde"]>, (typeof BONDEFELT)[number]>
const profil = (bonde: Bondefelt) => ({
  handle: bonde.handle,
  merke: bonde.merke,
  navn: bonde.navn,
  sted: bonde.sted,
  omtale: bonde.omtale,
  bilde: bonde.bilde,
  bilde_fokus: bonde.bilde_fokus,
  bilde_zoom: bonde.bilde_zoom,
  instagram: bonde.instagram,
  facebook: bonde.facebook,
  nettside: bonde.nettside,
})
type Profil = ReturnType<typeof profil>

// MEDBØNDENE: bøndene som selger sammen med eieren av droppet (modules/dropp/models/medbonde.ts), per bonde-id.
// bonde_id er ikke en lenke, så de leses for seg, i ett kall for alle droppene. Bare godkjente bønder vises.
async function lesMedbonder(container: MedusaContainer, droppene: Dropprad[]) {
  const ider = [...new Set(droppene.flatMap((dropp) => dropp.medbonder.flatMap((m) => (m ? [m.bonde_id] : []))))]
  if (!ider.length) {
    return new Map<string, Profil>()
  }
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "bonde", fields: ["id", ...BONDEFELT], filters: { id: ider, status: "godkjent" } })
  return new Map(data.map((bonde) => [bonde.id, profil(bonde)]))
}

const hode = (dropp: Dropprad, medbonde: Map<string, Profil>) => ({
  handle: dropp.handle,
  navn: dropp.navn,
  ingress: dropp.ingress,
  status: dropp.status,
  apner_at: dropp.apner_at,
  frist_at: dropp.frist_at,
  sendes: dropp.sendes,
  tagger: dropp.tagger,
  levering: dropp.levering,
  // Hovedbonden eier droppet og er selgeren.
  bonde: dropp.bonde ? profil(dropp.bonde) : null,
  // Bøndene som selger sammen med hovedbonden, etter merket, så rekkefølgen er den samme hver gang.
  medbonder: dropp.medbonder
    .flatMap((m) => {
      const bonde = m && medbonde.get(m.bonde_id)
      return bonde ? [bonde] : []
    })
    .sort((a, b) => a.merke.localeCompare(b.merke, "nb")),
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

// Forhåndsvisningen: droppsiden slik den blir, bygget av et utkast. Ingenting er laget i Medusa ennå, så prisene og
// antallene er de bonden har skrevet. Den kan aldri bestilles fra.
export async function lesForhandsvisning(container: MedusaContainer, utkast: Utkast, bonde_id: string | null) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: bonder } = bonde_id
    ? await query.graph({
        entity: "bonde",
        fields: [...BONDEFELT],
        filters: { id: bonde_id },
      })
    : { data: [] }
  const { data: funnet } = utkast.varer.length
    ? await query.graph({
        entity: "plantesort",
        fields: [
          "handle", "navn", "fullt_navn", "farge", "status",
          "art.handle", "art.latinsk_navn", "art.navn", "art.slekt.handle", "art.slekt.navn",
          "serie.navn", "serie.omtale", "bilder.*",
        ],
        // Også sortene bonden selv har foreslått, så hun ser hele droppet før de er godkjent.
        filters: { handle: utkast.varer.map((vare) => vare.sort), status: ["godkjent", "foreslatt", "rettes"] },
      })
    : { data: [] }
  const sort = new Map(funnet.map((s) => [sortnokkel({ art: s.art.handle, sort: s.handle }), s]))
  // En foreslått sort har bare bildene bonden lastet opp. De er ikke godkjent, og har ikke fått noen rolle.
  const bildeAv = (s: (typeof funnet)[number], rolle: string) => {
    const bilder = s.bilder.flatMap((b) => (b && b.status !== "avvist" ? [b] : [])).sort((a, b) => a.rekkefolge - b.rekkefolge)
    const valgt = bilder.find((b) => b.rolle === rolle) ?? (rolle === "stilker" && s.status !== "godkjent" ? bilder[0] : undefined)
    return bilde(valgt)
  }
  const antall = new Map(utkast.varer.map((vare) => [sortnokkel(vare), vare.antall]))
  const bonde = bonder[0]

  return {
    handle: "forhandsvisning",
    navn: utkast.navn,
    ingress: utkast.ingress,
    status: "kommer" as const,
    apner_at: null,
    frist_at: utkast.frist ? sluttenAvDagen(utkast.frist) : null,
    sendes: utkast.sendes,
    tagger: utkast.tagger,
    levering: utkast.levering,
    bonde: bonde ? profil(bonde) : null,
    // Medbøndene settes på droppet etter at det er laget (/admin/dropp/<dropp>/fordeling), så utkastet har ingen.
    medbonder: [],
    kan_bestilles: false,
    enhet: utkast.enhet,
    frakt: utkast.frakt,
    toppbilde: utkast.toppbilde ? { ...utkast.toppbilde, fokus: null, ki_generert: false } : null,
    rabattrinn: [...utkast.rabattrinn].sort((a, b) => a.fra - b.fra),
    // Varene har ikke fått noen id ennå. Adressen til sorten gjør nytten.
    sorter: utkast.varer.flatMap((vare) => {
      const s = sort.get(sortnokkel(vare))
      return s
        ? [
            {
              id: sortnokkel(vare),
              navn: s.navn,
              fullt_navn: s.fullt_navn,
              farge: s.farge,
              serie: s.serie?.navn ?? null,
              serieomtale: s.serie?.omtale ?? null,
              art: {
                handle: s.art.handle,
                latinsk_navn: s.art.latinsk_navn,
                navn: s.art.navn,
                slekt: { handle: s.art.slekt.handle, navn: s.art.slekt.navn },
              },
              sort: s.handle,
              portrett: bildeAv(s, "portrett"),
              stilker: bildeAv(s, "stilker"),
              pris: vare.pris,
              igjen: vare.antall,
              med_i_rabatt: vare.med_i_rabatt,
            },
          ]
        : []
    }),
    pakker: utkast.pakker.map((pakke, i) => ({
      id: `pakke-${i}`,
      navn: pakke.navn,
      tekst: pakke.tekst || null,
      pris: pakke.pris,
      plugger: pakke.innhold.reduce((sum, linje) => sum + linje.antall, 0),
      // Så mange pakker rekker pluggene til, når ingen sorter selges enkeltvis.
      igjen: pakke.innhold.length
        ? Math.min(...pakke.innhold.map((linje) => Math.floor((antall.get(sortnokkel(linje)) ?? 0) / linje.antall)))
        : 0,
      innhold: pakke.innhold.map((linje) => ({ vare_id: sortnokkel(linje), antall: linje.antall })),
    })),
  }
}

// Forsiden: droppene som er annonsert eller åpne, med blomsterhodene til sortene.
// Bondens side viser de samme, avgrenset til hennes egne med utvalg.
export async function lesDroppliste(container: MedusaContainer, utvalg: Record<string, unknown> = {}) {
  const droppene = await lesDroppene(container, { ...utvalg, status: [...SYNLIGE_DROPP] })
  const medbonde = await lesMedbonder(container, droppene)
  const rekkefolge = (dropp: Dropprad) => new Date(dropp.frist_at ?? dropp.apner_at ?? 8.64e15).getTime()
  return droppene
    .sort((a, b) => rekkefolge(a) - rekkefolge(b))
    .map((dropp) => ({
      ...hode(dropp, medbonde),
      hoder: sortvarer(dropp).map((vare) => ({
        navn: vare.plantesort.navn,
        om: [vare.plantesort.serie?.navn, vare.plantesort.farge].filter(Boolean).join(" · "),
        portrett: bildeMedRolle(vare.plantesort.bilder, "portrett"),
      })),
    }))
}

// Medbøndene i ett dropp slik e-postene til følgerne trenger dem: id-en, og hvem og hvor. Bare godkjente bønder,
// etter merket.
export async function lesMedbonderI(container: MedusaContainer, medbonder: ({ bonde_id: string } | null)[]) {
  const ider = medbonder.flatMap((m) => (m ? [m.bonde_id] : []))
  if (!ider.length) {
    return []
  }
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "bonde", fields: ["id", "handle", "merke", "navn", "sted"], filters: { id: ider, status: "godkjent" } })
  return data
    .map((b) => ({ id: b.id, handle: b.handle, merke: b.merke, navn: b.navn, sted: b.sted }))
    .sort((a, b) => a.merke.localeCompare(b.merke, "nb"))
}

// Adressene til droppene en bonde er medbonde i. Bondens side viser dem sammen med bondens egne.
export async function lesMedbondeDropp(container: MedusaContainer, bonde_id: string) {
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "medbonde", fields: ["dropp.handle"], filters: { bonde_id } })
  return data.flatMap((medbonde) => (medbonde.dropp ? [medbonde.dropp.handle] : []))
}

// Droppsiden: droppet med sortene og pakkene, prisene og hvor mye som er igjen.
export async function lesDropp(container: MedusaContainer, handle: string, salgskanal_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [dropp] = await lesDroppene(container, { handle })
  if (!dropp) {
    return null
  }

  const varer = varerI(dropp)
  const medbonde = await lesMedbonder(container, [dropp])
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
    ...hode(dropp, medbonde),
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
        navn: vare.plantesort.art.navn,
        // Lenken til oppslaget er /blomst/<slekt>/<sort>.
        slekt: { handle: vare.plantesort.art.slekt.handle, navn: vare.plantesort.art.slekt.navn },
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
export async function lesSelgesI(container: MedusaContainer, plantesort_id: string | string[]) {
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

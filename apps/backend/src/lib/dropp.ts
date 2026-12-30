import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getVariantAvailability, MathBN, QueryContext } from "@medusajs/framework/utils"
import { KART_MODULE } from "../modules/kart"
import type KartService from "../modules/kart/service"
import { BRUK, FARGEGRUPPER, LEVETIDER } from "../modules/plantebibliotek/models/felles"
import { sluttenAvDagen, sortnokkel, Utkast } from "../workflows/dropp/skjema"
import { fase, kanBestilles } from "./fase"
import { lesAktiveHentesteder } from "./hentested"
import { BONDEFELT, lesMedbondekart, medbonderI, profil, type Medbondekart } from "./medbonde"
import { renKode, virkerFra } from "./rabattkode"
import { SYNLIGE_DROPP } from "../modules/dropp/models/felles"
import { VALUTA } from "./butikk"
import { lesNavnevisning, type Navnevisning } from "./navnevisning"
import { nyanserFor } from "./nyanser"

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
  "id", "handle", "navn", "ingress", "status", "apner_at", "frist_at", "stenger_at", "sendes", "enhet", "frakt", "tagger",
  "levering",
  "toppbilde", "toppbilde_fokus", "toppbilde_speilet", "toppbilde_ki_generert", "toppbilde_farge",
  "rabattrinn.fra", "rabattrinn.prosent",
  "bonde.id", "bonde.handle", "bonde.merke", "bonde.navn", "bonde.sted", "bonde.omtale",
  "bonde.bilde", "bonde.bilde_fokus", "bonde.bilde_zoom", "bonde.instagram", "bonde.facebook", "bonde.nettside",
  "medbonder.bonde_id",
  "varer.id", "varer.type", "varer.rekkefolge", "varer.med_i_rabatt",
  "varer.eier_id", "varer.felles", "varer.pluggstorrelse", "varer.enhet",
  "varer.innhold.vare_id", "varer.innhold.antall",
  "varer.product.id",
  // Id-ene på sorten, arten og slekten trengs for å finne oversettelsene av navnene og fargen.
  "varer.plantesort.id", "varer.plantesort.handle", "varer.plantesort.navn", "varer.plantesort.fullt_navn",
  "varer.plantesort.farge", "varer.plantesort.fargegrupper", "varer.plantesort.nyanser",
  "varer.plantesort.art.id", "varer.plantesort.art.handle", "varer.plantesort.art.latinsk_navn",
  "varer.plantesort.art.navn", "varer.plantesort.art.levetid", "varer.plantesort.art.bruk",
  "varer.plantesort.art.slekt.id", "varer.plantesort.art.slekt.handle", "varer.plantesort.art.slekt.navn",
  "varer.plantesort.art.slekt.latinsk_navn",
  "varer.plantesort.serie.navn", "varer.plantesort.serie.omtale",
  "varer.plantesort.bilder.*",
]

async function lesDroppene(container: MedusaContainer, filters: Record<string, unknown>, locale?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "dropp", fields: DROPPFELT, filters }, { locale })
  return data
}

type Dropprad = Awaited<ReturnType<typeof lesDroppene>>[number]

// Medbøndene i droppene, i ett kall (src/lib/medbonde.ts).
const lesMedbonder = (container: MedusaContainer, droppene: Dropprad[]) =>
  lesMedbondekart(container, droppene.flatMap((dropp) => dropp.medbonder))

const hode = (dropp: Dropprad, medbonde: Medbondekart) => ({
  handle: dropp.handle,
  navn: dropp.navn,
  ingress: dropp.ingress,
  status: dropp.status,
  apner_at: dropp.apner_at,
  frist_at: dropp.frist_at,
  // «Lukker for pakking». Mellom fristen og dette er det sluttsalg (src/lib/fase.ts).
  stenger_at: dropp.stenger_at,
  fase: fase(dropp),
  sendes: dropp.sendes,
  // Frakten per bestilling, i kroner. Står også i listen: panelene på «Alle dropp» og forsiden viser den.
  frakt: tall(dropp.frakt),
  tagger: dropp.tagger,
  levering: dropp.levering,
  // Hovedbonden eier droppet og er selgeren.
  bonde: dropp.bonde ? profil(dropp.bonde) : null,
  // Bøndene som selger sammen med hovedbonden.
  medbonder: medbonderI(medbonde, dropp.medbonder).map(profil),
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

// Arts- og slektsnavnene og fargene i droppene på kundens språk, eller det latinske navnet og null
// (lib/navnevisning.ts). Ett kall for alle droppene.
const lesVisning = (container: MedusaContainer, droppene: Dropprad[], locale?: string) =>
  lesNavnevisning(
    container,
    locale,
    droppene.flatMap((dropp) =>
      sortvarer(dropp).flatMap(({ plantesort: sort }) => [sort.id, sort.art.id, sort.art.slekt.id])
    )
  )

// Toppbildet slik butikken viser det. farge er kortfargen i «Alle dropp» (src/lib/kortfarge.ts), null når den
// ikke kunne regnes ut.
const toppbildet = (dropp: Dropprad) =>
  dropp.toppbilde
    ? {
        url: dropp.toppbilde,
        fokus: dropp.toppbilde_fokus,
        speilet: dropp.toppbilde_speilet,
        ki_generert: dropp.toppbilde_ki_generert,
        farge: dropp.toppbilde_farge,
      }
    : null

// Det filtrene i «Alle dropp» trenger, regnet ut fra sortene i droppet. Verdiene står i samme rekkefølge som i
// plantebiblioteket (src/modules/plantebibliotek/models/felles.ts), og slektene etter navnet på kundens språk.
function filterFor(dropp: Dropprad, vis: Navnevisning) {
  const sorter = sortvarer(dropp).map((vare) => vare.plantesort)
  const slekter = new Map(sorter.map((sort) => [sort.art.slekt.handle, vis.navn(sort.art.slekt)]))
  const fargegrupper = new Set(sorter.flatMap((sort) => sort.fargegrupper as string[]))
  const bruk = new Set(sorter.flatMap((sort) => sort.art.bruk as string[]))
  return {
    slekter: [...slekter]
      .map(([handle, navn]) => ({ handle, ...navn }))
      .sort((a, b) => a.navn.localeCompare(b.navn, vis.sprak) || a.handle.localeCompare(b.handle)),
    fargegrupper: FARGEGRUPPER.filter((gruppe) => fargegrupper.has(gruppe)),
    levetid: LEVETIDER.filter((levetid) => sorter.some((sort) => sort.art.levetid === levetid)),
    bruk: BRUK.filter((verdi) => bruk.has(verdi)),
  }
}

// Forhåndsvisningen: droppsiden slik den blir, bygget av et utkast. Ingenting er laget i Medusa ennå, så prisene og
// antallene er de bonden har skrevet. Den kan aldri bestilles fra.
export async function lesForhandsvisning(
  container: MedusaContainer,
  utkast: Utkast,
  bonde_id: string | null,
  locale?: string
) {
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
          "id", "handle", "navn", "fullt_navn", "farge", "fargegrupper", "nyanser", "status",
          "art.id", "art.handle", "art.latinsk_navn", "art.navn",
          "art.slekt.id", "art.slekt.handle", "art.slekt.navn", "art.slekt.latinsk_navn",
          "serie.id", "serie.navn", "serie.omtale", "bilder.*",
        ],
        // Også sortene bonden selv har foreslått, så hun ser hele droppet før de er godkjent.
        filters: { handle: utkast.varer.map((vare) => vare.sort), status: ["godkjent", "foreslatt", "rettes"] },
      }, { locale })
    : { data: [] }
  const vis = await lesNavnevisning(container, locale, funnet.flatMap((s) => [s.id, s.art.id, s.art.slekt.id]))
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
    stenger_at: utkast.frist && utkast.stenger ? sluttenAvDagen(utkast.stenger) : null,
    // Forhåndsvisningen kan ikke bestilles fra, så den har ingen fase.
    fase: null,
    sendes: utkast.sendes,
    tagger: utkast.tagger,
    levering: utkast.levering,
    bonde: bonde ? profil(bonde) : null,
    // Medbøndene settes på droppet etter at det er laget (/admin/dropp/<dropp>/fordeling), så utkastet har ingen.
    medbonder: [],
    // Hentestedene slås på i droppet etter at det er laget (/admin/dropp/<dropp>/henting).
    hentesteder: [],
    kan_bestilles: false,
    rabattkode: null,
    enhet: utkast.enhet,
    frakt: utkast.frakt,
    // Kortfargen regnes ut når droppet lages. Forhåndsvisningen er droppsiden, som ikke bruker den. Utkast som ble
    // lagret før bonden kunne velge utsnitt, har ikke fokus.
    toppbilde: utkast.toppbilde
      ? { ...utkast.toppbilde, fokus: utkast.toppbilde.fokus ?? null, ki_generert: false, farge: null }
      : null,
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
              farge: vis.farge(s),
              fargegrupper: s.fargegrupper,
              nyanser: nyanserFor(s),
              serie: s.serie?.navn ?? null,
              serieomtale: s.serie?.omtale ?? null,
              art: {
                handle: s.art.handle,
                latinsk_navn: s.art.latinsk_navn,
                ...vis.navn(s.art),
                slekt: { handle: s.art.slekt.handle, ...vis.navn(s.art.slekt) },
              },
              sort: s.handle,
              portrett: bildeAv(s, "portrett"),
              stilker: bildeAv(s, "stilker"),
              pris: vare.pris,
              igjen: vare.antall,
              med_i_rabatt: vare.med_i_rabatt,
              // Utkastet er hovedbondens alene: medbøndene legger inn sortene sine etter at droppet er lagt ut.
              bonde: bonde ? { handle: bonde.handle, merke: bonde.merke } : null,
              pluggstorrelse: null,
              enhet: utkast.enhet,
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

// Forsiden og «Alle dropp»: droppene som er annonsert eller åpne, med blomsterhodene til sortene, toppbildet med
// kortfargen, bøndene på kartet og det filtrene trenger. Bondens side viser de samme, avgrenset til hennes egne med
// utvalg.
export async function lesDroppliste(container: MedusaContainer, utvalg: Record<string, unknown> = {}, locale?: string) {
  const kart: KartService = container.resolve(KART_MODULE)
  const droppene = await lesDroppene(container, { ...utvalg, status: [...SYNLIGE_DROPP] }, locale)
  const [medbonde, vis] = await Promise.all([
    lesMedbonder(container, droppene),
    lesVisning(container, droppene, locale),
  ])
  // Hovedbonden og medbøndene i hvert dropp. Punktene på kartet leses for alle i ett kall, som på bondekartet
  // (src/lib/kart.ts).
  const bonder = new Map(
    droppene.map((dropp) => [
      dropp.id,
      [...(dropp.bonde ? [dropp.bonde] : []), ...medbonderI(medbonde, dropp.medbonder)],
    ])
  )
  const punkt = await kart.lesBondepunkter([...new Set([...bonder.values()].flat().map((bonde) => bonde.id))])
  const rekkefolge = (dropp: Dropprad) => new Date(dropp.frist_at ?? dropp.apner_at ?? 8.64e15).getTime()
  return droppene
    .sort((a, b) => rekkefolge(a) - rekkefolge(b))
    .map((dropp) => ({
      ...hode(dropp, medbonde),
      toppbilde: toppbildet(dropp),
      // farge er null når den ikke er oversatt til språket: butikken viser da fargegruppene.
      hoder: sortvarer(dropp).map((vare) => ({
        navn: vare.plantesort.navn,
        serie: vare.plantesort.serie?.navn ?? null,
        farge: vis.farge(vare.plantesort),
        fargegrupper: vare.plantesort.fargegrupper as string[],
        portrett: bildeMedRolle(vare.plantesort.bilder, "portrett"),
      })),
      // Bøndene i droppet som har et punkt på kartet. Uten postnummer har de ikke noe.
      punkter: bonder.get(dropp.id)!.flatMap((bonde) => {
        const p = punkt.get(bonde.id)
        return p ? [{ bonde: bonde.handle, merke: bonde.merke, sted: bonde.sted, lat: p.lat, lon: p.lon }] : []
      }),
      filter: filterFor(dropp, vis),
    }))
}

// Adressene til droppene en bonde er medbonde i. Bondens side viser dem sammen med bondens egne.
export async function lesMedbondeDropp(container: MedusaContainer, bonde_id: string) {
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "medbonde", fields: ["dropp.handle"], filters: { bonde_id } })
  return data.flatMap((medbonde) => (medbonde.dropp ? [medbonde.dropp.handle] : []))
}

// Droppsiden: droppet med sortene og pakkene, prisene og hvor mye som er igjen.
// kode: rabattkoden fra bondens lenke (…/dropp/<dropp>?kode=KODE). Hører den til droppet og ikke er stoppet, er den med
// i svaret, så siden kan si hva den gir og når den virker. Om den gjelder for brettet, avgjøres når den legges på
// (src/lib/rabattkode.ts). En kode fra et annet dropp er ikke med, som en kode som ikke finnes.
export async function lesDropp(
  container: MedusaContainer,
  handle: string,
  salgskanal_id: string,
  kode?: string,
  locale?: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [dropp] = await lesDroppene(container, { handle }, locale)
  if (!dropp) {
    return null
  }
  const vis = await lesVisning(container, [dropp], locale)
  const { data: koder } = kode
    ? await query.graph({
        entity: "rabattkode",
        fields: ["kode", "prosent", "hvem"],
        filters: { kode: renKode(kode), dropp_id: dropp.id, stoppet_at: null },
      })
    : { data: [] }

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
  // Bonden som eier pluggene av en sort: medbonden som la den inn, ellers hovedbonden. Null for en felles sort, og
  // for en medbonde som ikke er godkjent lenger. Butikken viser henne på kortet når droppet har flere bønder.
  const eierAv = (vare: (typeof varer)[number]) => {
    const eier = vare.eier_id ? medbonde.get(vare.eier_id) : vare.felles ? null : dropp.bonde
    return eier ? { handle: eier.handle, merke: eier.merke } : null
  }

  const hentesteder = await lesAktiveHentesteder(container, dropp.id)

  return {
    ...hode(dropp, medbonde),
    kan_bestilles: kanBestilles(dropp),
    // «Kan hentes hos <navn> i <poststed>». Bare navnet og poststedet: adressen står i kassen.
    hentesteder: hentesteder.map((h) => ({ navn: h.navn, poststed: h.poststed })),
    rabattkode: koder[0]
      ? {
          kode: koder[0].kode,
          prosent: koder[0].prosent,
          hvem: koder[0].hvem,
          virker_fra: dropp.frist_at ? virkerFra(dropp.frist_at) : null,
        }
      : null,
    enhet: dropp.enhet,
    toppbilde: toppbildet(dropp),
    rabattrinn: dropp.rabattrinn
      .flatMap((trinn) => (trinn ? [{ fra: trinn.fra, prosent: trinn.prosent }] : []))
      .sort((a, b) => a.fra - b.fra),
    sorter: sortvarer(dropp).map((vare) => ({
      id: vare.id,
      navn: vare.plantesort.navn,
      fullt_navn: vare.plantesort.fullt_navn,
      farge: vis.farge(vare.plantesort),
      fargegrupper: vare.plantesort.fargegrupper,
      nyanser: nyanserFor(vare.plantesort),
      serie: vare.plantesort.serie?.navn ?? null,
      serieomtale: vare.plantesort.serie?.omtale ?? null,
      art: {
        handle: vare.plantesort.art.handle,
        latinsk_navn: vare.plantesort.art.latinsk_navn,
        ...vis.navn(vare.plantesort.art),
        // Lenken til oppslaget er /blomst/<slekt>/<sort>.
        slekt: { handle: vare.plantesort.art.slekt.handle, ...vis.navn(vare.plantesort.art.slekt) },
      },
      sort: vare.plantesort.handle,
      portrett: bildeMedRolle(vare.plantesort.bilder, "portrett"),
      stilker: bildeMedRolle(vare.plantesort.bilder, "stilker"),
      pris: pris(vare),
      igjen: igjen(vare),
      med_i_rabatt: vare.med_i_rabatt,
      bonde: eierAv(vare),
      pluggstorrelse: vare.pluggstorrelse,
      // Salgsenheten for sorten. dropp.enhet er den vanlige i droppet, for sorter som ikke har sin egen.
      enhet: vare.enhet ?? dropp.enhet,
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

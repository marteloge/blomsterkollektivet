import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { DROPPSTATUSER, SYNLIGE_DROPP } from "../modules/dropp/models/felles"
import type PlantebibliotekService from "../modules/plantebibliotek/service"
import { lesDroppvarer, lesDyrkerkart, type Droppvarelenke, type Dyrkerkart } from "./dyrkere"
import { fase } from "./fase"
import { tilHandle } from "./handle"
import { lesMedbondekart, medbonderI } from "./medbonde"
import { lesNavnevisning, type Navnevisning } from "./navnevisning"
import { nyanserFor } from "./nyanser"
import { feil } from "./tekster"

// PLANTEBIBLIOTEKET slik butikken leser det: slekter, og sortene under dem. Adressene er /blomst/<slekt> og
// /blomst/<slekt>/<sort>. Bare det som er godkjent, er med: en sort er synlig når både den og arten er godkjent,
// og en slekt er synlig når den har minst én slik sort.

// Slektsnavnet er det første ordet i det latinske artsnavnet: «Scabiosa» i «Scabiosa atropurpurea».
// Stor forbokstav og resten små, så «scabiosa» og «Scabiosa» blir samme slekt.
export function slektsnavnI(latinsk_navn: string) {
  const ord = latinsk_navn.trim().split(/\s+/)[0] ?? ""
  return ord.charAt(0).toUpperCase() + ord.slice(1).toLowerCase()
}

export async function finnSlekt(bibliotek: PlantebibliotekService, artsnavn: string) {
  const [slekt] = await bibliotek.listPlanteslekts({ latinsk_navn: slektsnavnI(artsnavn) }, { take: 1 })
  return slekt ?? null
}

// Slekten en ny art hører til. Finnes den ikke, lages den med det latinske navnet som adresse.
// Administrator kan velge et annet ord når hun godkjenner arten (Marte 2026-12-19).
export async function finnEllerLagSlekt(bibliotek: PlantebibliotekService, artsnavn: string) {
  const funnet = await finnSlekt(bibliotek, artsnavn)
  if (funnet) {
    return { id: funnet.id, ny: false }
  }
  const latinsk_navn = slektsnavnI(artsnavn)
  const kort = tilHandle(latinsk_navn)
  if (!kort) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.latinskSlekt")
  }
  // Adressen kan være tatt av en slekt som har fått et annet ord enn sitt latinske navn.
  const opptatt = (await bibliotek.listPlanteslekts({ handle: kort }, { take: 1 })).length > 0
  const slekt = await bibliotek.createPlanteslekts({
    handle: opptatt ? `${kort}-slekt` : kort,
    navn: latinsk_navn,
    latinsk_navn,
  })
  return { id: slekt.id, ny: true }
}

// Alle sortene i en slekt, uansett art og status. Adressen til en sort må være ledig blant disse, for sortene
// i en slekt deler adresse: /blomst/<slekt>/<sort>.
export async function sorterISlekt(bibliotek: PlantebibliotekService, slekt_id: string) {
  const arter = await bibliotek.listPlantearts({ slekt_id }, { relations: ["sorter"] })
  return arter.flatMap((art) => art.sorter)
}

type MedStatus = { status: string } | null
const godkjente = <T extends MedStatus>(liste: T[]) =>
  liste.filter((ting): ting is NonNullable<T> => ting?.status === "godkjent")

type Bilderad = { url: string; rolle: string; status: string; rekkefolge: number } | null
const bilderI = <T extends Bilderad>(bilder: T[]) => godkjente(bilder).sort((a, b) => a.rekkefolge - b.rekkefolge)
const portrettI = (bilder: Bilderad[]) => bilderI(bilder).find((bilde) => bilde.rolle === "portrett")?.url ?? null

// Det butikken trenger for å vise et bilde: adressen, hvem som skal krediteres, og om det er laget med KI.
type Bildefelt = { url: string; alt: string | null; kreditering: string | null; rettighet: string; ki_generert: boolean }
const visning = (bilde: Bildefelt) => ({
  url: bilde.url,
  alt: bilde.alt,
  kreditering: bilde.kreditering,
  rettighet: bilde.rettighet,
  ki_generert: bilde.ki_generert,
})

// Ansiktet til en bonde ved sorten: hvem, og portrettet slik hun har lagt det til rette.
type Ansikt = { handle: string; merke: string; bilde: string | null; bilde_fokus: string | null; bilde_zoom: number | null }
const ansikt = (bonde: Ansikt) => ({
  handle: bonde.handle,
  merke: bonde.merke,
  bilde: bonde.bilde,
  bilde_fokus: bonde.bilde_fokus,
  bilde_zoom: bonde.bilde_zoom,
})

// SELGES I: droppene sortene er med i (varene fra lesDroppvarer), som er annonsert eller åpne. Hvert dropp står én
// gang, med sortene det har av dem og bøndene som selger i det. To kall uansett hvor mange sorter og dropp.
async function lesDroppeneMed(container: MedusaContainer, varer: Droppvarelenke[]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  if (!varer.length) {
    return []
  }
  const { data: droppene } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "handle", "navn", "status", "sendes", "frist_at", "stenger_at", "apner_at",
      "bonde.id", "bonde.handle", "bonde.merke", "bonde.bilde", "bonde.bilde_fokus", "bonde.bilde_zoom",
      "medbonder.bonde_id",
    ],
    filters: { id: [...new Set(varer.map((vare) => vare.dropp_id))], status: [...SYNLIGE_DROPP] },
  })
  const sorterI = new Map<string, Set<string>>()
  for (const vare of varer) {
    sorterI.set(vare.dropp_id, (sorterI.get(vare.dropp_id) ?? new Set()).add(vare.plantesort_id))
  }
  const medbonde = await lesMedbondekart(container, droppene.flatMap((dropp) => dropp.medbonder))
  return droppene.map((dropp) => {
    const medbonder = medbonderI(medbonde, dropp.medbonder)
    return {
      sorter: sorterI.get(dropp.id) ?? new Set<string>(),
      bonde_ider: [...(dropp.bonde ? [dropp.bonde.id] : []), ...medbonder.map((bonde) => bonde.id)],
      selges: {
        dropp: dropp.handle,
        navn: dropp.navn,
        status: dropp.status,
        sendes: dropp.sendes,
        frist_at: dropp.frist_at,
        stenger_at: dropp.stenger_at,
        fase: fase(dropp),
        apner_at: dropp.apner_at,
        bonde: dropp.bonde ? ansikt(dropp.bonde) : null,
        medbonder: medbonder.map(ansikt),
      },
    }
  })
}
type Droppet = Awaited<ReturnType<typeof lesDroppeneMed>>[number]

// DYRKES AV: bøndene som dyrker sorten (lib/dyrkere.ts: på siden sin, i et dropp som kommer, eller i et tidligere
// dropp), men som ikke selger den i et dropp som kan bestilles nå. De står under «Kan bestilles av».
function dyrkesAv(kart: Dyrkerkart, sort_id: string, droppene: Droppet[]) {
  const selger = new Set(droppene.flatMap((dropp) => (dropp.selges.fase ? dropp.bonde_ider : [])))
  return [...(kart.dyrkere.get(sort_id)?.keys() ?? [])]
    .flatMap((bonde_id) => {
      const bonde = !selger.has(bonde_id) && kart.bonder.get(bonde_id)
      return bonde ? [{ ...ansikt(bonde), navn: bonde.navn }] : []
    })
    .sort((a, b) => a.merke.localeCompare(b.merke, "nb"))
}

const sist = (...tider: (Date | string | null | undefined)[]) =>
  new Date(Math.max(...tider.flatMap((tid) => (tid ? [new Date(tid).getTime()] : []))))

// SPRÅK: lesingene for butikken tar språket kunden ber om (req.locale, fra ?locale=sv-SE eller headeren
// x-medusa-locale). Query bytter da ut tekstene som er oversatt i Medusa-admin, og lar resten stå på norsk.
// Oversettelsen finnes med id-en, så hvert nivå som har tekst som kan oversettes, må ha med id. Arts- og
// slektsnavnene og fargen går gjennom lib/navnevisning.ts: mangler oversettelsen, vises det latinske navnet og
// fargegruppen i stedet for det norske.

// Slektene som har noe å vise, alfabetisk. Sortene er med, så sidekartet kan lages av ett kall.
export async function lesSlekter(container: MedusaContainer, locale?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "planteslekt",
    fields: [
      "id", "handle", "navn", "latinsk_navn", "updated_at",
      "arter.status", "arter.updated_at",
      "arter.sorter.handle", "arter.sorter.fullt_navn", "arter.sorter.status", "arter.sorter.updated_at",
      "arter.sorter.bilder.url", "arter.sorter.bilder.rolle", "arter.sorter.bilder.status",
      "arter.sorter.bilder.rekkefolge",
    ],
  }, { locale })
  const vis = await lesNavnevisning(container, locale, data.map((slekt) => slekt.id))
  return data
    .flatMap((slekt) => {
      const arter = godkjente(slekt.arter)
      const sorter = arter
        .flatMap((art) => godkjente(art.sorter))
        .sort((a, b) => a.fullt_navn.localeCompare(b.fullt_navn, "nb"))
      if (!sorter.length) {
        return []
      }
      return [
        {
          handle: slekt.handle,
          ...vis.navn(slekt),
          latinsk_navn: slekt.latinsk_navn,
          antall_sorter: sorter.length,
          // Et blomsterhode til lenken på forsiden av biblioteket.
          portrett: portrettI(sorter[0].bilder),
          updated_at: sist(slekt.updated_at, ...arter.map((art) => art.updated_at), ...sorter.map((s) => s.updated_at)),
          sorter: sorter.map((sort) => ({ handle: sort.handle, fullt_navn: sort.fullt_navn, updated_at: sort.updated_at })),
        },
      ]
    })
    .sort((a, b) => a.navn.localeCompare(b.navn, vis.sprak) || a.handle.localeCompare(b.handle))
}

// Det butikken viser om en art på slekts- og sortssiden. Feltene leses ved navn, så det som er internt (status,
// id-er, tidsstempler) ikke går ut.
type Artfelt = {
  id: string
  handle: string
  latinsk_navn: string
  navn: string | null
  andre_navn: (string | null)[]
  familie: string | null
  levetid: string
  bruk: (string | null)[]
  lys: (string | null)[]
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  planteavstand_cm: number | null
  blomstring_fra: number | null
  blomstring_til: number | null
  herdighet: string | null
  kulde: string | null
  vaseliv_dager_min: number | null
  vaseliv_dager_max: number | null
  omtale: string | null
  dyrkerad: string | null
  updated_at: Date | string
}
const artUt = (art: Artfelt, vis: Navnevisning) => ({
  handle: art.handle,
  latinsk_navn: art.latinsk_navn,
  ...vis.navn(art),
  andre_navn: art.andre_navn,
  familie: art.familie,
  levetid: art.levetid,
  bruk: art.bruk,
  lys: art.lys,
  hoyde_cm_min: art.hoyde_cm_min,
  hoyde_cm_max: art.hoyde_cm_max,
  planteavstand_cm: art.planteavstand_cm,
  blomstring_fra: art.blomstring_fra,
  blomstring_til: art.blomstring_til,
  herdighet: art.herdighet,
  kulde: art.kulde,
  vaseliv_dager_min: art.vaseliv_dager_min,
  vaseliv_dager_max: art.vaseliv_dager_max,
  omtale: art.omtale,
  dyrkerad: art.dyrkerad,
  updated_at: art.updated_at,
})

// Et bilde slik slekts- og sortssiden viser det. Ikke kilde (der tillatelsen står) og ikke id-er.
type Bildeut = Bildefelt & { rolle: string; rekkefolge: number; frilagt: boolean | null }
const bildeUt = (bilde: Bildeut) => ({ ...visning(bilde), rolle: bilde.rolle, rekkefolge: bilde.rekkefolge, frilagt: bilde.frilagt })

// Siden for en slekt: artene med fakta og dyrkeråd, sortene under hver art, og droppene som selger noe fra slekten.
// Id-ene leses fordi oversettelsene finnes med dem, men sendes ikke ut.
export async function lesSlekt(container: MedusaContainer, handle: string, locale?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "planteslekt",
    fields: [
      "id", "handle", "navn", "latinsk_navn", "andre_navn", "omtale", "updated_at",
      "arter.id", "arter.status", "arter.handle", "arter.latinsk_navn", "arter.navn", "arter.andre_navn",
      "arter.familie", "arter.levetid", "arter.bruk", "arter.lys", "arter.hoyde_cm_min", "arter.hoyde_cm_max",
      "arter.planteavstand_cm", "arter.blomstring_fra", "arter.blomstring_til", "arter.herdighet", "arter.kulde",
      "arter.vaseliv_dager_min", "arter.vaseliv_dager_max", "arter.omtale", "arter.dyrkerad", "arter.updated_at",
      "arter.serier.id", "arter.serier.handle", "arter.serier.navn", "arter.serier.omtale", "arter.serier.foredler",
      "arter.sorter.id", "arter.sorter.handle", "arter.sorter.navn", "arter.sorter.fullt_navn", "arter.sorter.farge",
      "arter.sorter.fargegrupper", "arter.sorter.nyanser", "arter.sorter.blomst_cm_min", "arter.sorter.blomst_cm_max",
      "arter.sorter.hoyde_cm_min", "arter.sorter.hoyde_cm_max", "arter.sorter.egenskaper", "arter.sorter.status",
      "arter.sorter.updated_at", "arter.sorter.serie.handle", "arter.sorter.serie.navn",
      "arter.sorter.bilder.url", "arter.sorter.bilder.rolle", "arter.sorter.bilder.alt",
      "arter.sorter.bilder.kreditering", "arter.sorter.bilder.rettighet", "arter.sorter.bilder.ki_generert",
      "arter.sorter.bilder.rekkefolge", "arter.sorter.bilder.frilagt", "arter.sorter.bilder.status",
    ],
    filters: { handle },
  }, { locale })
  const slekt = data[0]
  const arter = godkjente(slekt?.arter ?? [])
    .map((art) => ({ ...art, sorter: godkjente(art.sorter) }))
    .filter((art) => art.sorter.length > 0)
    .sort((a, b) => a.latinsk_navn.localeCompare(b.latinsk_navn, "nb"))
  if (!slekt || !arter.length) {
    return null
  }
  const alle = arter.flatMap((art) => art.sorter)
  const vis = await lesNavnevisning(container, locale, [
    slekt.id,
    ...arter.map((art) => art.id),
    ...alle.map((sort) => sort.id),
  ])
  return {
    handle: slekt.handle,
    ...vis.navn(slekt),
    latinsk_navn: slekt.latinsk_navn,
    andre_navn: slekt.andre_navn,
    omtale: slekt.omtale,
    updated_at: sist(slekt.updated_at, ...arter.map((art) => art.updated_at), ...alle.map((sort) => sort.updated_at)),
    arter: arter.map(({ sorter, serier, ...art }) => ({
      ...artUt(art, vis),
      // Bare seriene som har en sort å vise.
      serier: serier.flatMap((serie) =>
        serie && sorter.some((sort) => sort.serie?.handle === serie.handle)
          ? [{ handle: serie.handle, navn: serie.navn, omtale: serie.omtale, foredler: serie.foredler }]
          : []
      ),
      sorter: sorter
        .map((sort) => ({
          handle: sort.handle,
          navn: sort.navn,
          fullt_navn: sort.fullt_navn,
          farge: vis.farge(sort),
          fargegrupper: sort.fargegrupper,
          nyanser: nyanserFor(sort),
          blomst_cm_min: sort.blomst_cm_min,
          blomst_cm_max: sort.blomst_cm_max,
          hoyde_cm_min: sort.hoyde_cm_min,
          hoyde_cm_max: sort.hoyde_cm_max,
          egenskaper: sort.egenskaper,
          updated_at: sort.updated_at,
          serie: sort.serie ? { handle: sort.serie.handle, navn: sort.serie.navn } : null,
          bilder: bilderI(sort.bilder).map(bildeUt),
        }))
        .sort((a, b) => a.fullt_navn.localeCompare(b.fullt_navn, "nb")),
    })),
    selges_i: (await lesDroppeneMed(container, await lesDroppvarer(container, alle.map((sort) => sort.id)))).map(
      (dropp) => dropp.selges
    ),
  }
}

// OVERSIKTEN, /blomst: alle synlige sorter i ett svar, lett nok til at butikken filtrerer i nettleseren. Antall kall
// er det samme uansett hvor mange sorter det er: sortene, droppene som selger dem og bøndene som dyrker dem.
// Taket: hele biblioteket går i ett svar. Blir det mange hundre sorter, bør filtreringen flyttes hit.
export async function lesOversikt(container: MedusaContainer, locale?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data }, kart] = await Promise.all([
    query.graph({
      entity: "plantesort",
      fields: [
        "id", "handle", "navn", "fullt_navn", "farge", "fargegrupper", "nyanser", "blomst_cm_min", "blomst_cm_max",
        "art.id", "art.handle", "art.latinsk_navn", "art.navn", "art.levetid", "art.kulde", "art.vaseliv_dager_min",
        "art.vaseliv_dager_max", "art.hoyde_cm_min", "art.hoyde_cm_max", "art.status",
        "art.slekt.id", "art.slekt.handle", "art.slekt.navn", "art.slekt.latinsk_navn",
        "serie.handle", "serie.navn",
        "bilder.url", "bilder.alt", "bilder.kreditering", "bilder.rettighet", "bilder.ki_generert", "bilder.frilagt",
        "bilder.rolle", "bilder.status", "bilder.rekkefolge",
      ],
      filters: { status: "godkjent" },
    }, { locale }),
    lesDyrkerkart(container, DROPPSTATUSER),
  ])
  const sorter = data.filter((sort) => sort.art.status === "godkjent")
  const [droppene, vis] = await Promise.all([
    lesDroppvarer(container, sorter.map((sort) => sort.id)).then((varer) => lesDroppeneMed(container, varer)),
    lesNavnevisning(
      container,
      locale,
      sorter.flatMap((sort) => [sort.id, sort.art.id, sort.art.slekt.id])
    ),
  ])
  const frist = (dropp: Droppet) => (dropp.selges.frist_at ? new Date(dropp.selges.frist_at).getTime() : Infinity)

  return {
    sorter: sorter
      .map((sort) => {
        const iSorten = droppene.filter((dropp) => dropp.sorter.has(sort.id))
        const bilder = bilderI(sort.bilder)
        const stilker = bilder.find((bilde) => bilde.rolle === "stilker")
        const portrett = bilder.find((bilde) => bilde.rolle === "portrett")
        const { art } = sort
        return {
          handle: sort.handle,
          navn: sort.navn,
          fullt_navn: sort.fullt_navn,
          farge: vis.farge(sort),
          fargegrupper: sort.fargegrupper,
          nyanser: nyanserFor(sort),
          blomst_cm_min: sort.blomst_cm_min,
          blomst_cm_max: sort.blomst_cm_max,
          art: {
            handle: art.handle,
            latinsk_navn: art.latinsk_navn,
            ...vis.navn(art),
            levetid: art.levetid,
            kulde: art.kulde,
            vaseliv_dager_min: art.vaseliv_dager_min,
            vaseliv_dager_max: art.vaseliv_dager_max,
            hoyde_cm_min: art.hoyde_cm_min,
            hoyde_cm_max: art.hoyde_cm_max,
            slekt: { handle: art.slekt.handle, ...vis.navn(art.slekt), latinsk_navn: art.slekt.latinsk_navn },
          },
          serie: sort.serie ? { handle: sort.serie.handle, navn: sort.serie.navn } : null,
          stilker: stilker ? { ...visning(stilker), frilagt: stilker.frilagt } : null,
          portrett: portrett ? visning(portrett) : null,
          // Bare det som kan bestilles nå, nærmeste frist først. Det som kommer, står under «Dyrkes av».
          selges_i: iSorten
            .filter((dropp) => dropp.selges.fase)
            .sort((a, b) => frist(a) - frist(b))
            .map((dropp) => dropp.selges),
          dyrkes_av: dyrkesAv(kart, sort.id, iSorten),
        }
      })
      .sort((a, b) => a.fullt_navn.localeCompare(b.fullt_navn, "nb")),
  }
}

// Hvor mange andre sorter fra slekten sortssiden lenker til.
const MAKS_ANDRE = 12

// Oppslaget for en sort, funnet med adressen (slekt og sort) eller med nøkkelen søknader og utkast bruker
// (art og sort). Har arten, serien, bildene, droppene den selges i, bøndene som dyrker den, og andre sorter i
// slekten. Feltene leses ved navn: bondens første forslag (forrige), merknaden til henne, kilden til bildene og
// id-ene skal ikke ut. Id-ene leses fordi oversettelsene og koblingene finnes med dem.
export async function lesSortoppslag(
  container: MedusaContainer,
  hvor: { slekt: string; sort: string } | { art: string; sort: string },
  locale?: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "plantesort",
    fields: [
      "id", "handle", "navn", "fullt_navn", "andre_navn", "farge", "fargegrupper", "nyanser", "blomst_cm_min",
      "blomst_cm_max", "hoyde_cm_min", "hoyde_cm_max", "egenskaper", "omtale", "updated_at", "serie_id",
      "art.id", "art.status", "art.handle", "art.latinsk_navn", "art.navn", "art.andre_navn", "art.familie",
      "art.levetid", "art.bruk", "art.lys", "art.hoyde_cm_min", "art.hoyde_cm_max", "art.planteavstand_cm",
      "art.blomstring_fra", "art.blomstring_til", "art.herdighet", "art.kulde", "art.vaseliv_dager_min",
      "art.vaseliv_dager_max", "art.omtale", "art.dyrkerad", "art.updated_at",
      "art.slekt.id", "art.slekt.handle", "art.slekt.navn", "art.slekt.latinsk_navn",
      "serie.id", "serie.handle", "serie.navn", "serie.omtale", "serie.foredler",
      "bilder.url", "bilder.rolle", "bilder.alt", "bilder.kreditering", "bilder.rettighet", "bilder.ki_generert",
      "bilder.rekkefolge", "bilder.frilagt", "bilder.status",
    ],
    filters: { handle: hvor.sort, status: "godkjent" },
  }, { locale })
  const sort = data.find(
    (rad) =>
      rad.art.status === "godkjent" &&
      ("slekt" in hvor ? rad.art.slekt.handle === hvor.slekt : rad.art.handle === hvor.art)
  )
  if (!sort) {
    return null
  }

  const { data: arter } = await query.graph({
    entity: "planteart",
    fields: [
      "sorter.id", "sorter.handle", "sorter.fullt_navn", "sorter.farge", "sorter.fargegrupper", "sorter.nyanser",
      "sorter.status", "sorter.serie_id",
      "sorter.bilder.url", "sorter.bilder.rolle", "sorter.bilder.status", "sorter.bilder.rekkefolge",
    ],
    filters: { slekt_id: sort.art.slekt.id, status: "godkjent" },
  }, { locale })
  // Sortene i samme serie står først. Det er dem kunden oftest vil sammenligne med.
  const sammeSerie = (andre: { serie_id: string | null }) => (sort.serie_id && andre.serie_id === sort.serie_id ? 0 : 1)
  const andre = arter
    .flatMap((art) => godkjente(art.sorter))
    .filter((annen) => annen.id !== sort.id)
    .sort((a, b) => sammeSerie(a) - sammeSerie(b) || a.fullt_navn.localeCompare(b.fullt_navn, "nb"))

  const varer = await lesDroppvarer(container, [sort.id])
  const [droppene, kart, vis] = await Promise.all([
    lesDroppeneMed(container, varer),
    lesDyrkerkart(container, DROPPSTATUSER, {
      plantesort_id: sort.id,
      dropp_id: [...new Set(varer.map((vare) => vare.dropp_id))],
    }),
    lesNavnevisning(container, locale, [sort.id, sort.art.id, sort.art.slekt.id, ...andre.map((annen) => annen.id)]),
  ])
  return {
    handle: sort.handle,
    navn: sort.navn,
    fullt_navn: sort.fullt_navn,
    andre_navn: sort.andre_navn,
    farge: vis.farge(sort),
    fargegrupper: sort.fargegrupper,
    nyanser: nyanserFor(sort),
    blomst_cm_min: sort.blomst_cm_min,
    blomst_cm_max: sort.blomst_cm_max,
    hoyde_cm_min: sort.hoyde_cm_min,
    hoyde_cm_max: sort.hoyde_cm_max,
    egenskaper: sort.egenskaper,
    omtale: sort.omtale,
    updated_at: sort.updated_at,
    art: {
      ...artUt(sort.art, vis),
      slekt: { handle: sort.art.slekt.handle, ...vis.navn(sort.art.slekt), latinsk_navn: sort.art.slekt.latinsk_navn },
    },
    serie: sort.serie
      ? { handle: sort.serie.handle, navn: sort.serie.navn, omtale: sort.serie.omtale, foredler: sort.serie.foredler }
      : null,
    bilder: bilderI(sort.bilder).map(bildeUt),
    selges_i: droppene.map((dropp) => dropp.selges),
    dyrkes_av: dyrkesAv(kart, sort.id, droppene),
    i_slekten: andre.slice(0, MAKS_ANDRE).map((annen) => ({
      handle: annen.handle,
      fullt_navn: annen.fullt_navn,
      farge: vis.farge(annen),
      fargegrupper: annen.fargegrupper,
      nyanser: nyanserFor(annen),
      portrett: portrettI(annen.bilder),
    })),
    antall_i_slekten: andre.length + 1,
  }
}

// Slektene slik administrator ser dem: også de som ikke er synlige ennå, med artene under.
export async function lesSlekterForAdmin(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const { data } = await query.graph({
    entity: "planteslekt",
    fields: [
      "id", "handle", "navn", "latinsk_navn", "andre_navn", "omtale",
      "arter.latinsk_navn", "arter.navn", "arter.status", "arter.sorter.status",
    ],
  })
  return data
    .map((slekt) => {
      // En art som er avvist, hører ikke til noe sted. En slekt som bare har slike, er det ingenting å rette på.
      const arter = slekt.arter.flatMap((art) => (art && art.status !== "avvist" ? [art] : []))
      const antall_sorter = godkjente(arter).flatMap((art) => godkjente(art.sorter)).length
      return {
        id: slekt.id,
        handle: slekt.handle,
        navn: slekt.navn,
        latinsk_navn: slekt.latinsk_navn,
        andre_navn: slekt.andre_navn,
        omtale: slekt.omtale,
        arter: arter.map((art) => ({ latinsk_navn: art.latinsk_navn, navn: art.navn, status: art.status })),
        antall_sorter,
        // Siden /blomst/<slekt> finnes når slekten har minst én godkjent sort i en godkjent art.
        synlig: antall_sorter > 0,
        lenke: `${config.admin.storefrontUrl}/blomst/${slekt.handle}`,
      }
    })
    .filter((slekt) => slekt.arter.length > 0)
    .sort((a, b) => a.navn.localeCompare(b.navn, "nb"))
}

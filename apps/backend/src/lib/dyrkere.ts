import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import PlantesortDroppvare from "../links/plantesort-droppvare"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { DROPPSTATUSER, SYNLIGE_DROPP } from "../modules/dropp/models/felles"
import { lesNavnevisning } from "./navnevisning"
import { nyanserFor } from "./nyanser"

// HVEM DYRKER EN SORT. Her leses det bare. En bonde dyrker en sort når sorten står under «Det som vokser her» på siden
// hennes (bondeside.blomstene, og delen er ikke skjult), eller når hun selger den i et dropp. I et dropp med flere
// bønder dyrker hver bonde sortene hun eier (droppvare.eier_id, src/modules/dropp/models/droppvare.ts): en medbonde dem
// hun har lagt inn, hovedbonden resten. En felles sort er hovedbondens og medbøndenes som har en prosent av den.
// Brukes av «Hvem dyrker favoritten din?» på forsiden (lesDyrkere, droppene som er planlagt, kommer eller er åpne)
// og av «Dyrkes av» i plantebiblioteket (lib/plantebibliotek.ts, også tidligere dropp).

// Høyst så mange sorter. Klyngen på forsiden er tegnet for rundt 26 blomsterhoder.
const MAKS_SORTER = 40

type Droppstatus = (typeof DROPPSTATUSER)[number]
// Har bonden sorten i flere dropp, vises det som er nærmest å kunne bestilles, og ellers det siste.
const DROPPRANG: Record<Droppstatus, number> = { apent: 0, kommer: 1, planlagt: 2, pakkes: 3, sendt: 4 }
type Dropp = { handle: string; navn: string; status: Droppstatus }
// Bare på bondens side, uten dropp: sist.
const rang = (dropp: Dropp | null) => (dropp ? DROPPRANG[dropp.status] : 5)

// En bonde som dyrker sorter, slik butikken viser henne. sted er stedet øverst på siden hennes når hun har skrevet det.
type Dyrker = {
  handle: string
  merke: string
  navn: string
  sted: string
  bilde: string | null
  bilde_fokus: string | null
  bilde_zoom: number | null
}
// For hver sort-id: bøndene (bonde-id) som dyrker den, og droppet hos hver av dem. Bøndene står for seg, med id-en.
export type Dyrkerkart = { dyrkere: Map<string, Map<string, Dropp | null>>; bonder: Map<string, Dyrker> }

type Toppen = { sted?: string } | null
type Deler = { skjult?: string[] } | null
type Bildeholder = { url: string; rolle: string; status: string; rekkefolge: number } | null

const portrettI = (bilder: Bildeholder[]) =>
  bilder
    .flatMap((bilde) => (bilde?.status === "godkjent" && bilde.rolle === "portrett" ? [bilde] : []))
    .sort((a, b) => a.rekkefolge - b.rekkefolge)[0]?.url ?? null

// Droppvarene sortene er med i, og droppet hver av dem står i. To kall, uansett hvor mange sorter.
export type Droppvarelenke = { droppvare_id: string; plantesort_id: string; dropp_id: string }
export async function lesDroppvarer(container: MedusaContainer, plantesort_id: string[]): Promise<Droppvarelenke[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  if (!plantesort_id.length) {
    return []
  }
  const { data: lenker } = await query.graph({
    entity: PlantesortDroppvare.entryPoint,
    fields: ["droppvare_id", "plantesort_id"],
    filters: { plantesort_id },
  })
  if (!lenker.length) {
    return []
  }
  const { data: varer } = await query.graph({
    entity: "droppvare",
    fields: ["id", "dropp_id"],
    filters: { id: lenker.map((lenke) => lenke.droppvare_id) },
  })
  const droppFor = new Map(varer.map((vare) => [vare.id, vare.dropp_id]))
  return lenker.flatMap((lenke) => {
    const dropp_id = droppFor.get(lenke.droppvare_id)
    return dropp_id ? [{ droppvare_id: lenke.droppvare_id, plantesort_id: lenke.plantesort_id, dropp_id }] : []
  })
}

// Gir for hver sort bøndene som dyrker den, med droppet hos hver av dem som er nærmest å kunne bestilles (null når
// sorten bare står på siden hennes). Bare godkjente bønder, og bare dropp med en status i droppstatuser.
// Droppene og sidene siles i spørringene. Med kun leses bare det som gjelder den ene sorten: droppene den er med i
// (dropp_id, fra lesDroppvarer) og sidene som har den. Uten leses alle droppene med statusene og alle sidene, og
// taket er at det vokser med alle bøndenes dropp. Fire kall, seks med kun, uansett hvor mange sorter og bønder.
export async function lesDyrkerkart(
  container: MedusaContainer,
  droppstatuser: readonly Droppstatus[],
  kun?: { plantesort_id: string; dropp_id: string[] }
): Promise<Dyrkerkart> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bondetjeneste: BondeService = container.resolve(BONDE_MODULE)
  const [{ data: droppene }, sider] = await Promise.all([
    kun && !kun.dropp_id.length
      ? { data: [] }
      : query.graph({
          entity: "dropp",
          fields: [
            "handle", "navn", "status", "bonde.id", "medbonder.bonde_id", "medbonder.prosent",
            "varer.plantesort.id", "varer.eier_id", "varer.felles",
          ],
          filters: { status: [...droppstatuser], ...(kun ? { id: kun.dropp_id } : {}) },
        }),
    // blomstene er en JSON-liste med sort-id-er. $contains blir @> i Postgres.
    bondetjeneste.listBondesides(kun ? { blomstene: { $contains: [kun.plantesort_id] } } : {}, {
      select: ["bonde_id", "deler", "blomstene"],
    }),
  ])
  const ider = new Set([
    ...sider.map((side) => side.bonde_id),
    ...droppene.flatMap((dropp) => [
      ...(dropp.bonde ? [dropp.bonde.id] : []),
      ...(dropp.medbonder ?? []).flatMap((medbonde) => (medbonde ? [medbonde.bonde_id] : [])),
    ]),
  ])
  const [{ data: bonder }, topper] = ider.size
    ? await Promise.all([
        query.graph({
          entity: "bonde",
          fields: ["id", "handle", "merke", "navn", "sted", "bilde", "bilde_fokus", "bilde_zoom"],
          filters: { id: [...ider], status: "godkjent" },
        }),
        bondetjeneste.listBondesides({ bonde_id: [...ider] }, { select: ["bonde_id", "topp"] }),
      ])
    : [{ data: [] }, []]
  const godkjent = new Set(bonder.map((bonde) => bonde.id))
  const toppFor = new Map(topper.map((side) => [side.bonde_id, side.topp]))

  const dyrkere = new Map<string, Map<string, Dropp | null>>()
  const merk = (sort_id: string, bonde_id: string, dropp: Dropp | null) => {
    const hos = dyrkere.get(sort_id) ?? new Map<string, Dropp | null>()
    const har = hos.get(bonde_id)
    if (har === undefined || rang(dropp) < rang(har)) {
      hos.set(bonde_id, dropp)
    }
    dyrkere.set(sort_id, hos)
  }
  for (const side of sider) {
    const skjult = ((side.deler ?? null) as Deler)?.skjult ?? []
    if (godkjent.has(side.bonde_id) && !skjult.includes("blomstene")) {
      // Lagret som JSON. Formen er blomsteneSkjema i src/workflows/bondeside/skjema.ts: id-ene til sortene.
      for (const sort_id of (side.blomstene ?? []) as unknown as string[]) {
        merk(sort_id, side.bonde_id, null)
      }
    }
  }
  for (const dropp of droppene) {
    // Droppet teller bare når hovedbonden er godkjent.
    if (!dropp.bonde || !godkjent.has(dropp.bonde.id)) {
      continue
    }
    const droppet: Dropp = { handle: dropp.handle, navn: dropp.navn, status: dropp.status }
    // Medbøndene som har en del av de felles sortene. En som ikke er godkjent, faller bort når bøndene slås opp under.
    const medFelles = (dropp.medbonder ?? []).flatMap((m) => (m && m.prosent > 0 ? [m.bonde_id] : []))
    for (const vare of dropp.varer ?? []) {
      if (!vare?.plantesort) {
        continue
      }
      const eiere = vare.eier_id ? [vare.eier_id] : vare.felles ? [dropp.bonde.id, ...medFelles] : [dropp.bonde.id]
      for (const bonde_id of eiere) {
        merk(vare.plantesort.id, bonde_id, droppet)
      }
    }
  }

  return {
    dyrkere,
    bonder: new Map(
      bonder.map((bonde) => [
        bonde.id,
        {
          handle: bonde.handle,
          merke: bonde.merke,
          navn: bonde.navn,
          sted: ((toppFor.get(bonde.id) ?? null) as Toppen)?.sted || bonde.sted,
          bilde: bonde.bilde,
          bilde_fokus: bonde.bilde_fokus,
          bilde_zoom: bonde.bilde_zoom,
        },
      ])
    ),
  }
}

// HVEM DYRKER FAVORITTEN DIN? Kapitlet «Blomstene» på forsiden (GET /store/plantebibliotek/dyrkere). Sortene i
// plantebiblioteket, hver med de godkjente bøndene som har den på siden sin eller i et dropp som er planlagt, kommer
// eller er åpent. Taket: alle godkjente sorter leses, og utvalget (portrett først, MAKS_SORTER) gjøres i minnet.
// Blir det mange hundre sorter, bør det gjøres i databasen.
export async function lesDyrkere(container: MedusaContainer, locale?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: sorter }, { dyrkere, bonder }] = await Promise.all([
    query.graph(
      {
        entity: "plantesort",
        fields: [
          // Id-ene på arten og slekten trengs for å finne oversettelsene av navnene.
          "id", "handle", "fullt_navn", "farge", "fargegrupper", "nyanser",
          "art.id", "art.status", "art.slekt.id", "art.slekt.handle", "art.slekt.navn", "art.slekt.latinsk_navn",
          "bilder.url", "bilder.rolle", "bilder.status", "bilder.rekkefolge",
        ],
        filters: { status: "godkjent" },
      },
      { locale }
    ),
    lesDyrkerkart(container, SYNLIGE_DROPP),
  ])
  const godkjente = sorter.filter((sort) => sort.art?.status === "godkjent")
  // Slektsnavnet og fargen på kundens språk, eller det latinske navnet og null (lib/navnevisning.ts).
  const vis = await lesNavnevisning(container, locale, godkjente.flatMap((sort) => [sort.id, sort.art.slekt.id]))
  const liste = godkjente
    .map((sort) => ({
      handle: sort.handle,
      fullt_navn: sort.fullt_navn,
      farge: vis.farge(sort),
      fargegrupper: sort.fargegrupper,
      nyanser: nyanserFor(sort),
      portrett: portrettI(sort.bilder),
      slekt: { handle: sort.art.slekt.handle, ...vis.navn(sort.art.slekt) },
      bonder: [...(dyrkere.get(sort.id) ?? new Map<string, Dropp | null>())]
        .flatMap(([bonde_id, dropp]) => {
          const bonde = bonder.get(bonde_id)
          return bonde ? [{ bonde, dropp }] : []
        })
        .sort((a, b) => rang(a.dropp) - rang(b.dropp) || a.bonde.merke.localeCompare(b.bonde.merke, "nb"))
        .map(({ bonde, dropp }) => ({ ...bonde, dropp })),
    }))
  // Sortene med et blomsterhode først (klyngen viser bare dem), og blant dem de som noen dyrker. Ellers alfabetisk.
  const forst = (sort: (typeof liste)[number]) => (sort.portrett ? 0 : 2) + (sort.bonder.length ? 0 : 1)
  return liste
    .sort((a, b) => forst(a) - forst(b) || a.fullt_navn.localeCompare(b.fullt_navn, "nb"))
    .slice(0, MAKS_SORTER)
}

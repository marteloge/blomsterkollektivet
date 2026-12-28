import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { DROPPSTATUSER, SYNLIGE_DROPP } from "../modules/dropp/models/felles"

// HVEM DYRKER EN SORT. Her leses det bare. En bonde dyrker en sort når sorten står under «Det som vokser her» på siden
// hennes (bondeside.blomstene, og delen er ikke skjult), eller når hun selger den i et dropp. En medbonde dyrker
// sortene hun har plugger av i droppet (droppandel, src/modules/dropp/models/droppandel.ts).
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

// Alle godkjente bønder leses i ett kall med droppene sine, og sidene deres i ett til, uansett hvor mange sorter det
// gjelder. Gir for hver sort bøndene som dyrker den, med droppet hos hver av dem som er nærmest å kunne bestilles
// (null når sorten bare står på siden hennes). Bare dropp med en status i droppstatuser teller.
// Taket: arbeidet vokser med alle bøndene og alle droppene deres, også dem som ikke teller (de siles bort her).
// Blir det mange års dropp, bør droppene hentes for seg med status i droppstatuser, slik lib/dropp.ts gjør.
export async function lesDyrkerkart(
  container: MedusaContainer,
  droppstatuser: readonly Droppstatus[]
): Promise<Dyrkerkart> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bondetjeneste: BondeService = container.resolve(BONDE_MODULE)
  const { data: bonder } = await query.graph({
    entity: "bonde",
    fields: [
      "id", "handle", "merke", "navn", "sted", "bilde", "bilde_fokus", "bilde_zoom",
      "dropps.handle", "dropps.navn", "dropps.status", "dropps.varer.plantesort.id",
      "dropps.varer.andeler.bonde_id", "dropps.varer.andeler.antall",
    ],
    filters: { status: "godkjent" },
  })
  const ider = bonder.map((bonde) => bonde.id)
  const sider = ider.length
    ? await bondetjeneste.listBondesides({ bonde_id: ider }, { select: ["bonde_id", "topp", "deler", "blomstene"] })
    : []
  const sideFor = new Map(sider.map((side) => [side.bonde_id, side]))

  const dyrkere = new Map<string, Map<string, Dropp | null>>()
  const merk = (sort_id: string, bonde_id: string, dropp: Dropp | null) => {
    const hos = dyrkere.get(sort_id) ?? new Map<string, Dropp | null>()
    const har = hos.get(bonde_id)
    if (har === undefined || rang(dropp) < rang(har)) {
      hos.set(bonde_id, dropp)
    }
    dyrkere.set(sort_id, hos)
  }
  const teller = (status: string): status is Droppstatus => (droppstatuser as readonly string[]).includes(status)
  for (const bonde of bonder) {
    const side = sideFor.get(bonde.id)
    const skjult = ((side?.deler ?? null) as Deler)?.skjult ?? []
    if (side && !skjult.includes("blomstene")) {
      // Lagret som JSON. Formen er blomsteneSkjema i src/workflows/bondeside/skjema.ts: id-ene til sortene.
      for (const sort_id of (side.blomstene ?? []) as unknown as string[]) {
        merk(sort_id, bonde.id, null)
      }
    }
    for (const dropp of bonde.dropps ?? []) {
      if (!dropp || !teller(dropp.status)) {
        continue
      }
      for (const vare of dropp.varer ?? []) {
        if (vare?.plantesort) {
          const droppet = { handle: dropp.handle, navn: dropp.navn, status: dropp.status }
          merk(vare.plantesort.id, bonde.id, droppet)
          // Medbøndene som har plugger av sorten. En som ikke er godkjent, faller bort når bøndene slås opp under.
          for (const andel of vare.andeler ?? []) {
            if (andel && andel.antall > 0) {
              merk(vare.plantesort.id, andel.bonde_id, droppet)
            }
          }
        }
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
          sted: ((sideFor.get(bonde.id)?.topp ?? null) as Toppen)?.sted || bonde.sted,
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
          "id", "handle", "fullt_navn", "farge", "fargegrupper",
          "art.id", "art.status", "art.slekt.id", "art.slekt.handle", "art.slekt.navn",
          "bilder.url", "bilder.rolle", "bilder.status", "bilder.rekkefolge",
        ],
        filters: { status: "godkjent" },
      },
      { locale }
    ),
    lesDyrkerkart(container, SYNLIGE_DROPP),
  ])
  const liste = sorter
    .filter((sort) => sort.art?.status === "godkjent")
    .map((sort) => ({
      handle: sort.handle,
      fullt_navn: sort.fullt_navn,
      farge: sort.farge,
      fargegrupper: sort.fargegrupper,
      portrett: portrettI(sort.bilder),
      slekt: { handle: sort.art.slekt.handle, navn: sort.art.slekt.navn },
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

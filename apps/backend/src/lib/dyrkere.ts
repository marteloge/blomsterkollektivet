import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { SYNLIGE_DROPP } from "../modules/dropp/models/felles"

// HVEM DYRKER FAVORITTEN DIN? Kapitlet «Blomstene» på forsiden (GET /store/plantebibliotek/dyrkere). Her leses det bare.
// Sortene i plantebiblioteket, hver med de godkjente bøndene som dyrker den. En bonde dyrker en sort når sorten står
// under «Det som vokser her» på siden hennes (bondeside.blomstene, og delen er ikke skjult), eller når hun selger den i
// et dropp som er planlagt, kommer eller er åpent. En medbonde dyrker sortene bonden har plugger av i droppet
// (droppandel, src/modules/dropp/models/droppandel.ts).

// Høyst så mange sorter. Klyngen på forsiden er tegnet for rundt 26 blomsterhoder.
const MAKS_SORTER = 40

type Synlig = (typeof SYNLIGE_DROPP)[number]
const erSynlig = (status: string): status is Synlig => (SYNLIGE_DROPP as readonly string[]).includes(status)
// Har bonden sorten i flere dropp, vises det som er nærmest å kunne bestilles.
const DROPPRANG: Record<Synlig, number> = { apent: 0, kommer: 1, planlagt: 2 }

type Toppen = { sted?: string } | null
type Deler = { skjult?: string[] } | null
type Bildeholder = { url: string; rolle: string; status: string; rekkefolge: number } | null

const portrettI = (bilder: Bildeholder[]) =>
  bilder
    .flatMap((bilde) => (bilde?.status === "godkjent" && bilde.rolle === "portrett" ? [bilde] : []))
    .sort((a, b) => a.rekkefolge - b.rekkefolge)[0]?.url ?? null

// Alle godkjente sorter og alle godkjente bønder leses i to kall og kobles i minnet. Taket: arbeidet vokser med hele
// biblioteket og alle bøndene, og bøndene leses med alle droppene sine, også de som er sendt (de siles bort under).
// Blir det mange hundre sorter eller mange års dropp, bør utvalget (portrett først, MAKS_SORTER) gjøres i databasen,
// og droppene hentes for seg med status SYNLIGE_DROPP, slik lib/dropp.ts gjør.
export async function lesDyrkere(container: MedusaContainer, locale?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bondetjeneste: BondeService = container.resolve(BONDE_MODULE)
  const [{ data: sorter }, { data: bonder }] = await Promise.all([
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
    query.graph({
      entity: "bonde",
      fields: [
        "id", "handle", "merke", "navn", "sted", "bilde", "bilde_fokus", "bilde_zoom",
        "dropps.handle", "dropps.navn", "dropps.status", "dropps.varer.plantesort.id",
        "dropps.varer.andeler.bonde_id", "dropps.varer.andeler.antall",
      ],
      filters: { status: "godkjent" },
    }),
  ])
  const ider = bonder.map((bonde) => bonde.id)
  const sider = ider.length
    ? await bondetjeneste.listBondesides({ bonde_id: ider }, { select: ["bonde_id", "topp", "deler", "blomstene"] })
    : []
  const sideFor = new Map(sider.map((side) => [side.bonde_id, side]))

  // For hver sort: bøndene som dyrker den, og droppet hos hver av dem som er nærmest å kunne bestilles.
  type Dropp = { handle: string; navn: string; status: Synlig }
  const dyrkere = new Map<string, Map<string, Dropp | null>>()
  const merk = (sort_id: string, bonde_id: string, dropp: Dropp | null) => {
    const hos = dyrkere.get(sort_id) ?? new Map<string, Dropp | null>()
    const har = hos.get(bonde_id)
    if (!har || (dropp && DROPPRANG[dropp.status] < DROPPRANG[har.status])) {
      hos.set(bonde_id, dropp ?? har ?? null)
    }
    dyrkere.set(sort_id, hos)
  }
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
      if (!dropp || !erSynlig(dropp.status)) {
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

  const bondeFor = new Map(bonder.map((bonde) => [bonde.id, bonde]))
  const rang = (dropp: Dropp | null) => (dropp ? DROPPRANG[dropp.status] : 3)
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
          const bonde = bondeFor.get(bonde_id)
          return bonde ? [{ bonde, dropp }] : []
        })
        .sort((a, b) => rang(a.dropp) - rang(b.dropp) || a.bonde.merke.localeCompare(b.bonde.merke, "nb"))
        .map(({ bonde, dropp }) => ({
          handle: bonde.handle,
          merke: bonde.merke,
          navn: bonde.navn,
          sted: ((sideFor.get(bonde.id)?.topp ?? null) as Toppen)?.sted || bonde.sted,
          bilde: bonde.bilde,
          bilde_fokus: bonde.bilde_fokus,
          bilde_zoom: bonde.bilde_zoom,
          dropp,
        })),
    }))
  // Sortene med et blomsterhode først (klyngen viser bare dem), og blant dem de som noen dyrker. Ellers alfabetisk.
  const forst = (sort: (typeof liste)[number]) => (sort.portrett ? 0 : 2) + (sort.bonder.length ? 0 : 1)
  return liste
    .sort((a, b) => forst(a) - forst(b) || a.fullt_navn.localeCompare(b.fullt_navn, "nb"))
    .slice(0, MAKS_SORTER)
}

import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { leggInnPlanteartWorkflow } from "../workflows/plantebibliotek/legg-inn-planteart"
import type { ArtInn } from "../workflows/plantebibliotek/skjema"

// Legger Scabiosa atropurpurea med de tretten Scoop-sortene inn i plantebiblioteket.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/legg-inn-scoop.ts
// Trygg å kjøre flere ganger: finnes arten fra før, gjør den ingenting.
//
// Hvor opplysningene kommer fra: sortene, seriene, fargene og blomsterstørrelsene er de samme som i
// bestillingen hos Kolster og på Danzigers sider (docs/import-scoop.md, design/blaatrykk/dropp.html).
// Det norske navnet er sjekket mot Planteportalen (docs/blomster.md). Høyde, lys og dyrkeråd er ikke lagt inn,
// for de er ikke kontrollert. Bildene er ikke klarert, derfor «uavklart». Stilkbildene er Danzigers. Hodene er de
// Marte la inn 2026-12-28, og de krediteres ikke synlig. Et bibliotek som ble lagt inn før det, følger etter med
// oppdater-scoop-hoder.ts.

const ART = "scabiosa-atropurpurea"

type Serie = { handle: string; navn: string; omtale: string; cm: [number, number]; egenskaper: string[] }
const SERIER: Serie[] = [
  { handle: "scoop", navn: "Scoop", omtale: "Blomster på 6–7 cm.", cm: [6, 7], egenskaper: [] },
  { handle: "focal-scoop", navn: "Focal Scoop", omtale: "De største blomstene, 8–10 cm.", cm: [8, 10], egenskaper: [] },
  { handle: "bon-bon-scoop", navn: "Bon Bon Scoop", omtale: "Helt fylte og kulerunde. Slipper ikke pollen.", cm: [6, 7], egenskaper: ["fylt", "pollenfri"] },
  { handle: "hoop-scoop", navn: "Hoop Scoop", omtale: "Tofarget, 6 cm.", cm: [6, 6], egenskaper: ["tofarget"] },
]

// [serie, navn, farge, fargegrupper, navnet på bildefilene i design/assets]
type Fargegruppe = NonNullable<NonNullable<ArtInn["sorter"]>[number]["fargegrupper"]>[number]
const SORTER: [string, string, string, Fargegruppe[], string][] = [
  ["scoop", "Banana", "lys gul", ["gul"], "banana"],
  ["scoop", "Marshmallow", "rosa og hvit", ["rosa", "hvit"], "marshmallow"],
  ["scoop", "Candy", "rosa", ["rosa"], "candy"],
  ["scoop", "Lavender", "pastell lavendel", ["lilla"], "lavender"],
  ["scoop", "Mascarpone", "kremhvit", ["hvit"], "mascarpone"],
  ["scoop", "Red Velvet", "mørk lilla", ["lilla"], "red-velvet"],
  ["scoop", "Sweet Cherry", "mørk lilla", ["lilla"], "sweet-cherry"],
  ["focal-scoop", "White", "hvit", ["hvit"], "focal-white"],
  ["focal-scoop", "Popsicle", "sterk rosa", ["rosa"], "focal-popsicle"],
  ["bon-bon-scoop", "French Vanilla", "hvit med rosa skjær", ["hvit", "rosa"], "bonbon-french-vanilla"],
  ["bon-bon-scoop", "Sweetness", "lys lavendel", ["lilla"], "bonbon-sweetness"],
  ["bon-bon-scoop", "Punch", "rosa og hvit", ["rosa", "hvit"], "bonbon-punch"],
  ["hoop-scoop", "Strawberry", "rosa og hvit", ["rosa", "hvit"], "hoop-strawberry"],
]

const tilHandle = (navn: string) => navn.toLowerCase().replaceAll(" ", "-")

export default async function leggInnScoop({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: finnes } = await query.graph({ entity: "planteart", fields: ["id"], filters: { handle: ART } })
  if (finnes.length) {
    logger.info(`Plantebiblioteket har allerede ${ART}. Ingenting er endret.`)
    return
  }

  const art: ArtInn = {
    handle: ART,
    latinsk_navn: "Scabiosa atropurpurea",
    navn: "Sørgeskabiosa",
    andre_navn: ["skabiosa", "sweet scabious", "pincushion flower"],
    // Adressen er ordet folk bruker, /blomst/skabiosa. Foreslått av Claude 2026-12-19, ikke bestemt av Marte.
    slekt: { handle: "skabiosa", navn: "Skabiosa", latinsk_navn: "Scabiosa" },
    familie: "Caprifoliaceae",
    levetid: "ettarig",
    bruk: ["snittblomst"],
    omtale: "Tette, runde blomster på lange stilker.",
    status: "godkjent",
    serier: SERIER.map(({ handle, navn, omtale }) => ({ handle, navn, omtale, foredler: "Danziger" })),
    sorter: SORTER.map(([serieHandle, navn, farge, fargegrupper, fil]) => {
      const serie = SERIER.find((s) => s.handle === serieHandle)!
      // Scoop-sortene heter «Banana Scoop». De andre seriene har serienavnet først: «Focal Scoop White».
      const fulltNavn = serieHandle === "scoop" ? `${navn} Scoop` : `${serie.navn} ${navn}`
      const handle = tilHandle(fulltNavn)
      const bilde = { rettighet: "uavklart" as const, ki_generert: false }
      const danziger = { ...bilde, kreditering: "Danziger", kilde: "https://www.danzigeronline.com/" }
      return {
        handle,
        navn,
        fullt_navn: fulltNavn,
        serie: serieHandle,
        farge,
        fargegrupper,
        blomst_cm_min: serie.cm[0],
        blomst_cm_max: serie.cm[1],
        egenskaper: serie.egenskaper,
        status: "godkjent" as const,
        bilder: [
          { ...bilde, url: `/bibliotek/${ART}/${handle}-portrett.webp`, rolle: "portrett" as const, alt: `Blomsten til ${fulltNavn}` },
          // Mascarpone har bare hodet.
          ...(handle === "mascarpone-scoop"
            ? []
            : [{ ...danziger, url: `/bibliotek/${ART}/${handle}-stilker.webp`, rolle: "stilker" as const, alt: `Tre stilker av ${fulltNavn}` }]),
        ],
      }
    }),
  }

  const { result } = await leggInnPlanteartWorkflow(container).run({ input: art })
  logger.info(
    `La inn ${ART}: ${result.serie_ids.length} serier, ${result.sort_ids.length} sorter og ${result.bilde_ids.length} bilder.`
  )
}

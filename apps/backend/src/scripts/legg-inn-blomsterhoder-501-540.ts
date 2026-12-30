import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { leggInnArter } from "../lib/plantebibliotek-legg-inn"
import { PLANTEBIBLIOTEK_MODULE } from "../modules/plantebibliotek"
import type PlantebibliotekService from "../modules/plantebibliotek/service"
import { ARTER } from "./data/blomsterhoder-501-540"

// Legger de 40 sortene fra pakken «Blomsterhoder-501-540» inn i plantebiblioteket: artene med slekt, serier, sorter og
// hodet til hver sort. Opplysningene og kildene står i ./data/blomsterhoder-501-540.ts. Hodene er KI-illustrasjoner fra
// Marte og ligger i butikkens public/bibliotek, så butikken må være lagt ut først.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/legg-inn-blomsterhoder-501-540.ts
// Trygg å kjøre flere ganger, se ../lib/plantebibliotek-legg-inn.ts.

// Double Bonbon Snow Puff ble lagt inn uten serie. «Double Bonbon» er Plants of Distinctions navn på serien Double Click
// fra HM.Clause, og de andre Double Bonbon-sortene legges i den serien her, så Snow Puff flyttes dit med navnet uten
// serien. Adressen og det fulle navnet er som før.
const TIL_SERIE = { art: "cosmos-bipinnatus", sort: "double-bonbon-snow-puff", serie: "double-click", navn: "Snow Puff" }

export default async function leggInnBlomsterhoder({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
  const tall = await leggInnArter(container, ARTER)

  const [sort] = await bibliotek.listPlantesorts({ handle: TIL_SERIE.sort, art: { handle: TIL_SERIE.art } })
  const [serie] = await bibliotek.listPlanteseries({ handle: TIL_SERIE.serie, art: { handle: TIL_SERIE.art } })
  if (sort && serie && sort.serie_id !== serie.id) {
    await bibliotek.updatePlantesorts({ id: sort.id, serie_id: serie.id, navn: TIL_SERIE.navn })
    await container.resolve(Modules.SEARCH).ingest({ name: "plantesort.updated", data: { id: sort.id } })
  }

  logger.info(
    `Blomsterhoder 501–540: ${tall.arter} nye arter, ${tall.serier} nye serier og ${tall.sorter} nye sorter. ${tall.fantes} sorter fantes fra før.`
  )
}

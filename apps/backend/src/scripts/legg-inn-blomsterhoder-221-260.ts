import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { leggInnArter } from "../lib/plantebibliotek-legg-inn"
import { PLANTEBIBLIOTEK_MODULE } from "../modules/plantebibliotek"
import type PlantebibliotekService from "../modules/plantebibliotek/service"
import { ARTER } from "./data/blomsterhoder-221-260"

// Legger de 40 sortene fra pakken «Blomsterhoder-221-260» inn i plantebiblioteket: artene med slekt, serier, sorter og
// hodet til hver sort. Opplysningene og kildene står i ./data/blomsterhoder-221-260.ts. Hodene er KI-illustrasjoner fra
// Marte og ligger i butikkens public/bibliotek, så butikken må være lagt ut først.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/legg-inn-blomsterhoder-221-260.ts
// Trygg å kjøre flere ganger, se ../lib/plantebibliotek-legg-inn.ts.

// Lady Coral Lavender ble lagt inn uten serie, for da var ikke Lady Coral bekreftet som serie. Nå står serien i
// biblioteket (Chiltern og Plants of Distinction kaller den en serie), så sorten flyttes dit og får navnet uten serien.
const TIL_SERIE = { art: "callistephus-chinensis", sort: "lady-coral-lavender", serie: "lady-coral", navn: "Lavender" }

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
    `Blomsterhoder 221–260: ${tall.arter} nye arter, ${tall.serier} nye serier og ${tall.sorter} nye sorter. ${tall.fantes} sorter fantes fra før.`
  )
}

import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { leggInnArter } from "../lib/plantebibliotek-legg-inn"
import { PLANTEBIBLIOTEK_MODULE } from "../modules/plantebibliotek"
import type PlantebibliotekService from "../modules/plantebibliotek/service"
import { ARTER } from "./data/blomsterhoder-180"

// Legger sortene fra pakken «Blomsterkollektivet-180» som ikke sto i plantebiblioteket, inn: artene med slekt, serier,
// sorter og hodet til hver sort. Opplysningene og kildene står i ./data/blomsterhoder-180.ts. Hodene er
// KI-illustrasjoner fra Marte og ligger i butikkens public/bibliotek, så butikken må være lagt ut først.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/legg-inn-blomsterhoder-180.ts
// Trygg å kjøre flere ganger, se ../lib/plantebibliotek-legg-inn.ts.

// Pakken har et hode til «Løvemunn Costa Apricot». Det er samme sort som Avignon Apricot, som står i biblioteket:
// Evanthia ga Costa-serien nytt navn. Sorten får det gamle navnet som søkeord i stedet for å bli lagt inn to ganger.
const GAMMELT_NAVN = { art: "antirrhinum-majus", sort: "avignon-apricot", navn: "Costa Apricot" }

export default async function leggInnBlomsterhoder({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
  const tall = await leggInnArter(container, ARTER)

  const [sort] = await bibliotek.listPlantesorts({ handle: GAMMELT_NAVN.sort, art: { handle: GAMMELT_NAVN.art } })
  if (sort && !sort.andre_navn.includes(GAMMELT_NAVN.navn)) {
    await bibliotek.updatePlantesorts({ id: sort.id, andre_navn: [...sort.andre_navn, GAMMELT_NAVN.navn] })
    await container.resolve(Modules.SEARCH).ingest({ name: "plantesort.updated", data: { id: sort.id } })
  }

  logger.info(
    `Blomsterhoder 180: ${tall.arter} nye arter, ${tall.serier} nye serier og ${tall.sorter} nye sorter. ${tall.fantes} sorter fantes fra før.`
  )
}

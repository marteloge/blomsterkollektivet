import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { leggInnArter } from "../lib/plantebibliotek-legg-inn"
import { PLANTEBIBLIOTEK_MODULE } from "../modules/plantebibliotek"
import type PlantebibliotekService from "../modules/plantebibliotek/service"
import { ARTER } from "./data/blomsterhoder-581-620"

// Legger de 37 sortene fra pakken «Blomsterhoder-581-620» inn i plantebiblioteket: artene med slekt, serier, sorter og
// hodet til hver sort. Opplysningene og kildene står i ./data/blomsterhoder-581-620.ts. Hodene er KI-illustrasjoner fra
// Marte og ligger i butikkens public/bibliotek, så butikken må være lagt ut først.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/legg-inn-blomsterhoder-581-620.ts
// Trygg å kjøre flere ganger, se ../lib/plantebibliotek-legg-inn.ts.

// OPIUMSVALMUE (Marte 2026-12-30). Forskrift om såvarer § 28 forbyr å innføre og omsette frø som stammer fra plante
// som inneholder narkotiske stoffer. De tre opiumsvalmuene i pakken er derfor ikke med i dataene, og den ene som alt
// lå ute, settes tilbake til forslag, så den ikke vises i butikken. Medusa admin viser bare forslag fra bønder, så
// den må settes til godkjent igjen med et skript hvis regelen blir avklart.
const SKJULES = { art: "papaver-somniferum", sort: "paeoniflorum-black-beauty" }

export default async function leggInnBlomsterhoder({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
  const tall = await leggInnArter(container, ARTER)

  const [sort] = await bibliotek.listPlantesorts({ handle: SKJULES.sort, art: { handle: SKJULES.art } })
  const skjult = sort?.status === "godkjent"
  if (skjult) {
    await bibliotek.updatePlantesorts({ id: sort.id, status: "foreslatt" })
    await container.resolve(Modules.SEARCH).ingest({ name: "plantesort.updated", data: { id: sort.id } })
  }

  logger.info(
    `Blomsterhoder 581–620: ${tall.arter} nye arter, ${tall.serier} nye serier og ${tall.sorter} nye sorter. ${tall.fantes} sorter fantes fra før.` +
      (skjult ? ` ${SKJULES.sort} er satt tilbake til forslag.` : "")
  )
}

import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { lesFrilagt } from "../lib/plantebibliotek-frilagt"
import { PLANTEBIBLIOTEK_MODULE } from "../modules/plantebibliotek"
import type PlantebibliotekService from "../modules/plantebibliotek/service"

// Fyller inn plantebilde.frilagt for bildene som ble lagt inn før feltet fantes, og for dem som ikke kunne leses da.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/fyll-frilagt.ts
// Trygg å kjøre flere ganger: bare bilder uten svar leses. Butikken må kjøre, for bildene som kom med biblioteket,
// ligger der (/bibliotek/…).

export default async function fyllFrilagt({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)

  const bilder = await bibliotek.listPlantebildes({ frilagt: null }, { select: ["id", "url"] })
  // Få nok om gangen til at butikken og fillageret ikke får alle forespørslene samtidig.
  const OM_GANGEN = 8
  const svar: { id: string; frilagt: boolean | null }[] = []
  for (let i = 0; i < bilder.length; i += OM_GANGEN) {
    const del = bilder.slice(i, i + OM_GANGEN)
    svar.push(...(await Promise.all(del.map(async (bilde) => ({ id: bilde.id, frilagt: await lesFrilagt(container, bilde.url) })))))
  }
  const avgjort = svar.filter((bilde): bilde is { id: string; frilagt: boolean } => bilde.frilagt !== null)
  if (avgjort.length) {
    await bibliotek.updatePlantebildes(avgjort)
  }
  const frilagte = avgjort.filter((bilde) => bilde.frilagt).length
  logger.info(
    `Leste ${bilder.length} bilder uten svar: ${frilagte} frilagt, ${avgjort.length - frilagte} ikke frilagt, ` +
      `${bilder.length - avgjort.length} kunne ikke leses.`
  )
}

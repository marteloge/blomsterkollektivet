import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { hentKortfarge } from "../lib/kortfarge"
import { DROPP_MODULE } from "../modules/dropp"
import type DroppService from "../modules/dropp/service"

// Fyller inn kortfargen (dropp.toppbilde_farge, src/lib/kortfarge.ts) for dropp som har toppbilde, men ingen farge:
// de som ble laget før feltet fantes, og de der bildet ikke kunne leses da det ble satt.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/fyll-kortfarger.ts
// Trygg å kjøre flere ganger: dropp som har en farge, røres ikke.
export default async function fyllKortfarger({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const droppene: DroppService = container.resolve(DROPP_MODULE)

  const { data } = await query.graph({
    entity: "dropp",
    fields: ["id", "handle", "toppbilde", "toppbilde_fokus"],
    filters: { toppbilde: { $ne: null }, toppbilde_farge: null },
  })
  if (!data.length) {
    logger.info("Alle dropp med toppbilde har kortfarge. Ingenting er endret.")
    return
  }

  let fylt = 0
  for (const dropp of data) {
    const farge = await hentKortfarge(dropp.toppbilde!, dropp.toppbilde_fokus, (melding) => logger.warn(melding))
    if (farge) {
      await droppene.updateDropps({ id: dropp.id, toppbilde_farge: farge })
      fylt++
    }
    logger.info(`${dropp.handle}: ${farge ?? "ingen farge (bildet kunne ikke leses)"}`)
  }
  logger.info(`Kortfarge fylt inn for ${fylt} av ${data.length} dropp.`)
}

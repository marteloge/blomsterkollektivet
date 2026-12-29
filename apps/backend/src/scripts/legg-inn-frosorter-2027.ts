import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { leggInnArter } from "../lib/plantebibliotek-legg-inn"
import { ARTER } from "./data/frosorter-2027"

// Legger frøsortene Marte kjøpte til 2027, inn i plantebiblioteket: artene med slekt, serier, sorter og hodet til
// hver sort. Opplysningene og kildene står i ./data/frosorter-2027.ts. Hodene er KI-illustrasjoner fra Marte og
// ligger i butikkens public/bibliotek, så butikken må være lagt ut først.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/legg-inn-frosorter-2027.ts
// Trygg å kjøre flere ganger, se ../lib/plantebibliotek-legg-inn.ts.

export default async function leggInnFrosorter({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const tall = await leggInnArter(container, ARTER)

  logger.info(
    `Frøsorter 2027: ${tall.arter} nye arter, ${tall.serier} nye serier og ${tall.sorter} nye sorter. ${tall.fantes} sorter fantes fra før.`
  )
}

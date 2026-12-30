import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { leggInnArter } from "../lib/plantebibliotek-legg-inn"
import { ARTER } from "./data/blomsterhoder-701-740"

// Legger de 40 sortene fra pakken «Blomsterhoder-701-740» inn i plantebiblioteket: artene med slekt, serier, sorter og
// hodet til hver sort. Opplysningene og kildene står i ./data/blomsterhoder-701-740.ts. Hodene er KI-illustrasjoner fra
// Marte og ligger i butikkens public/bibliotek, så butikken må være lagt ut først.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/legg-inn-blomsterhoder-701-740.ts
// Trygg å kjøre flere ganger, se ../lib/plantebibliotek-legg-inn.ts.

export default async function leggInnBlomsterhoder({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const tall = await leggInnArter(container, ARTER)

  logger.info(
    `Blomsterhoder 701–740: ${tall.arter} nye arter, ${tall.serier} nye serier og ${tall.sorter} nye sorter. ${tall.fantes} sorter fantes fra før.`
  )
}

import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { leggInnArter } from "../lib/plantebibliotek-legg-inn"
import { PLANTEBIBLIOTEK_MODULE } from "../modules/plantebibliotek"
import type PlantebibliotekService from "../modules/plantebibliotek/service"
import { ARTER } from "./data/blomsterhoder-741-780"

// Legger de 40 sortene fra pakken «Blomsterhoder-741-780» inn i plantebiblioteket: artene med slekt, serier, sorter og
// hodet til hver sort. Opplysningene og kildene står i ./data/blomsterhoder-741-780.ts. Hodene er KI-illustrasjoner fra
// Marte og ligger i butikkens public/bibliotek, så butikken må være lagt ut først.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/legg-inn-blomsterhoder-741-780.ts
// Trygg å kjøre flere ganger, se ../lib/plantebibliotek-legg-inn.ts.

// Tulipanen Black Parrot kom inn med høyden 50–51 cm i forrige pakke (Floret 51 cm, RHS 50 cm). Den skal stå med
// 50 cm. Rettes bare når den fortsatt står slik den ble lagt inn.
const HOYDE = { art: "tulipa-gesneriana", sort: "black-parrot", fra: [50, 51], til: 50 }

export default async function leggInnBlomsterhoder({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
  const tall = await leggInnArter(container, ARTER)

  const [sort] = await bibliotek.listPlantesorts({ handle: HOYDE.sort, art: { handle: HOYDE.art } })
  const rettet = sort?.hoyde_cm_min === HOYDE.fra[0] && sort?.hoyde_cm_max === HOYDE.fra[1]
  if (rettet) {
    await bibliotek.updatePlantesorts({ id: sort.id, hoyde_cm_min: HOYDE.til, hoyde_cm_max: HOYDE.til })
    await container.resolve(Modules.SEARCH).ingest({ name: "plantesort.updated", data: { id: sort.id } })
  }

  logger.info(
    `Blomsterhoder 741–780: ${tall.arter} nye arter, ${tall.serier} nye serier og ${tall.sorter} nye sorter. ${tall.fantes} sorter fantes fra før.` +
      (rettet ? ` Høyden på ${HOYDE.sort} er rettet til ${HOYDE.til} cm.` : "")
  )
}

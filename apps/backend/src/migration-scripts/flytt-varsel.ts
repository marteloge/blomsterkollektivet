import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { nyHemmelighet } from "../lib/folging"
import { tekst } from "../lib/tekster"
import { DROPP_MODULE } from "../modules/dropp"
import type DroppService from "../modules/dropp/service"
import { FOLGING_MODULE } from "../modules/folging"
import type FolgingService from "../modules/folging/service"

// Påmeldingene til nyhetsbrevet lå før bolk 3 i varsel (dropp-modulen). Hver rad blir en abonnent med hvem og ønske,
// en følging av nyhetsbrevet, og et samtykke med kilden «forsiden» og datoen hun meldte seg på
// (docs/folg-og-varsler.md). Datoen hun meldte seg på, står i samtykketeksten. Ingen velkomst sendes. Skriptet tåler å kjøres på nytt: en adresse som allerede har
// en følging av nyhetsbrevet, hoppes over. varsel-tabellen blir stående til dataene er sjekket.
export default async function flyttVarsel({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const droppene: DroppService = container.resolve(DROPP_MODULE)
  const folging: FolgingService = container.resolve(FOLGING_MODULE)
  const varsler = await droppene.listVarsels({}, { take: null, order: { created_at: "ASC" } })
  let flyttet = 0
  for (const varsel of varsler) {
    const epost = varsel.epost.trim().toLowerCase()
    const [finnes] = await folging.listAbonnents({ epost }, { take: 1 })
    const abonnent =
      finnes ??
      (await folging.createAbonnents({
        epost,
        hvem: varsel.hvem,
        onske: varsel.onske,
        sprak: "nb",
        hemmelighet: nyHemmelighet(),
      }))
    const [nyhetsbrev] = await folging.listFolgings({ abonnent_id: abonnent.id, mal_type: "nyhetsbrev" }, { take: 1 })
    if (nyhetsbrev) {
      continue
    }
    const ny = await folging.createFolgings({
      abonnent_id: abonnent.id,
      mal_type: "nyhetsbrev",
      mal_id: null,
      valg: [],
      kilde: "forsiden",
    })
    await folging.createSamtykkes({
      abonnent_id: abonnent.id,
      folging_id: ny.id,
      ja: true,
      tekst: tekst("nb", "samtykke.flyttet", { dato: new Date(varsel.created_at).toISOString().slice(0, 10) }),
      kilde: "forsiden",
    })
    flyttet++
  }
  logger.info(`Flyttet ${flyttet} av ${varsler.length} påmeldinger til nyhetsbrevet over til følge-modulen`)
}

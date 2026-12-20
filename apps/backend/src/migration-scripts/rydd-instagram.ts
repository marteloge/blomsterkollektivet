import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { instagramnavn } from "../workflows/bonde/oppdater-bonde"

// Før 2026-12-20 ble Instagram-navnet lagret slik bonden skrev det i søknaden, med @ eller som en hel adresse.
// Butikken lager lenken av navnet alene, så de gamle radene ryddes til samme form som nye får. Et navn som ikke
// lar seg tolke, blir stående, og bonden retter det selv på profilen.
export default async function ryddInstagram({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  for (const bonde of await bonder.listBondes({})) {
    const navn = bonde.instagram ? instagramnavn(bonde.instagram) : null
    if (navn && navn !== bonde.instagram) {
      await bonder.updateBondes({ id: bonde.id, instagram: navn })
      logger.info(`Ryddet Instagram-navnet til bonden ${bonde.handle}`)
    }
  }
}

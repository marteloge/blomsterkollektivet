import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { finnManglendeUtsendingerWorkflow } from "../workflows/folging/utsending"

// Hver natt: lager utsendingene som mangler fordi en lytter feilet eller hendelsen ble borte (regel 1 i
// docs/folg-og-varsler.md).
export default async function finnManglendeUtsendinger(container: MedusaContainer) {
  const { result } = await finnManglendeUtsendingerWorkflow(container).run()
  if (result.length) {
    container.resolve(ContainerRegistrationKeys.LOGGER).info(`Laget ${result.length} utsendinger som manglet`)
  }
}

export const config = { name: "finn-manglende-utsendinger", schedule: "15 3 * * *" }

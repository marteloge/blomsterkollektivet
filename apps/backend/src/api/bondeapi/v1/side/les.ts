import type { MedusaContainer } from "@medusajs/framework/types"
import { lesGardsbilder, lesSide } from "../../../../lib/bonde"
import { BONDE_MODULE } from "../../../../modules/bonde"
import type BondeService from "../../../../modules/bonde/service"

// Siden slik API-et gir den: den lagrede siden, utkastet og gårdsbildene.
export async function lesApiSide(container: MedusaContainer, bonde_id: string) {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const profil = await bonder.retrieveBonde(bonde_id)
  const [{ side, utkast }, gardsbilder] = await Promise.all([
    lesSide(container, bonde_id, profil),
    lesGardsbilder(container, bonde_id),
  ])
  return { side, utkast, gardsbilder }
}

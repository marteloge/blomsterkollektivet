import { AuthContext, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { sammeNokkel } from "../../../../lib/kasse"
import { lesOrdre, tilKvittering } from "../../../../lib/kassevisning"
import { feil } from "../../../../lib/tekster"

// GET /store/bestilling/:id?nokkel=
// Kvitteringen for et brett som er kjøpt. Kontoen som bestilte, ser den uten nøkkel. Alle andre trenger nøkkelen
// fra lenken i e-posten. Uten riktig nøkkel er svaret det samme som når ordren ikke finnes.
export async function GET(req: MedusaRequest & { auth_context?: AuthContext }, res: MedusaResponse) {
  const ordre = await lesOrdre(req.scope, req.params.id)
  const kunde_id = req.auth_context?.actor_id
  const sin = !!ordre && !!kunde_id && ordre.customer_id === kunde_id
  if (!ordre || !(sin || sammeNokkel(ordre.nokkel, req.query.nokkel))) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  res.json({ bestilling: tilKvittering(ordre) })
}

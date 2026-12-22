import { AuthContext, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { sammeNokkel } from "../../../../lib/kasse"
import { lesBestilling, lesOrdre, tilKvittering } from "../../../../lib/kassevisning"
import { feil } from "../../../../lib/tekster"

// GET /store/bestilling/:id?nokkel=
// Kvitteringen for et brett som er kjøpt. Kontoen som bestilte, ser den uten nøkkel. Alle andre trenger nøkkelen
// fra lenken i e-posten. Uten riktig nøkkel er svaret det samme som når ordren ikke finnes.
// Kunden har én bestilling per dropp: svaret er bestillingen med tilleggene foldet inn (src/lib/tillegg.ts).
// :id kan også være et tillegg, med tilleggets egen nøkkel. Da sier lagt_til hvilket tillegg lenken gjaldt.
export async function GET(req: MedusaRequest & { auth_context?: AuthContext }, res: MedusaResponse) {
  const ordre = await lesOrdre(req.scope, req.params.id)
  const kunde_id = req.auth_context?.actor_id
  const sin = !!ordre && !!kunde_id && ordre.customer_id === kunde_id
  const bestilling = ordre && (sin || sammeNokkel(ordre.nokkel, req.query.nokkel)) ? await lesBestilling(req.scope, ordre.id) : null
  if (!ordre || !bestilling) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  res.json({ bestilling: { ...tilKvittering(bestilling), lagt_til: bestilling.id !== ordre.id ? ordre.nummer : null } })
}

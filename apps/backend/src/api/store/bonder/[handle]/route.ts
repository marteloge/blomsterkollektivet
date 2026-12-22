import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesOffentligBonde } from "../../../../lib/bonde"
import { feil } from "../../../../lib/tekster"

// GET /store/bonder/:handle   ?utkast=1
// Bondens side i butikken: profilen, droppene og siden hun har satt opp, med hendelsene, bildene og sortene.
// Bare godkjente bønder har en side. Med ?utkast=1 ser bonden selv utkastet sitt (innloggingen er valgfri her,
// se src/api/middlewares.ts). For alle andre er ?utkast=1 det samme som uten.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await lesOffentligBonde(req.scope, req.params.handle, {
    locale: req.locale,
    kunde_id: req.auth_context?.actor_id,
    utkast: req.query.utkast === "1",
  })
  if (!bonde) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBonden")
  }
  res.json({ bonde })
}

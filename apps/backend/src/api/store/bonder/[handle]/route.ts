import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesOffentligBonde } from "../../../../lib/bonde"

// GET /store/bonder/:handle
// Bondens side i butikken: profilen og droppene hennes. Bare godkjente bønder har en side.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const bonde = await lesOffentligBonde(req.scope, req.params.handle)
  if (!bonde) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke bonden")
  }
  res.json({ bonde })
}

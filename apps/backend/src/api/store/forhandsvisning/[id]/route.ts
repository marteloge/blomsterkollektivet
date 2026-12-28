import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesForhandsvisning } from "../../../../lib/dropp"
import { lesSoknadMedNokkel } from "../../../../lib/droppsoknad"
import { feil } from "../../../../lib/tekster"

// GET /store/forhandsvisning/:id?nokkel=
// Droppsiden slik den blir, bygget av utkastet. Uten innlogging: den som har nøkkelen, kan se den.
// Slik ser både bonden og administrator det kundene vil se. Svaret har samme form som /store/dropp/:handle.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const nokkel = typeof req.query.nokkel === "string" ? req.query.nokkel : ""
  const soknad = await lesSoknadMedNokkel(req.scope, req.params.id, nokkel)
  if (!soknad?.utkast) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeForhandsvisningen")
  }
  res.json({ dropp: await lesForhandsvisning(req.scope, soknad.utkast, soknad.bonde_id, req.locale) })
}

import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { krev } from "../../../../../../lib/bondeapi"
import { SIDEDELNAVN, type Sidedel } from "../../../../../../lib/bondeapi-beskrivelse"
import { feil } from "../../../../../../lib/tekster"
import { apiLagreSidedelWorkflow } from "../../../../../../workflows/bondeapi/endringer"
import { lesApiSide } from "../../les"

// PATCH /bondeapi/v1/side/deler/:del   { verdi }   (side:skriv)
// Lagrer én del med den samme arbeidsflyten som Bakrommet. Skjemaet for hver del står i src/lib/bondeapi-beskrivelse.ts.
export async function PATCH(req: MedusaRequest<{ verdi: unknown }>, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "side:skriv")
  const del = req.params.del as Sidedel
  if (!SIDEDELNAVN.includes(del)) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.side.ukjentDel")
  }
  await apiLagreSidedelWorkflow(req.scope).run({
    input: { bonde_id, nokkel_id, kilde, del: del === "rekkefolge" ? "deler" : del, verdi: req.validatedBody.verdi },
  })
  res.json(await lesApiSide(req.scope, bonde_id))
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { lesHentelisteWorkflow } from "../../../../../../workflows/ordre/ordre"

// GET /store/bonde/dropp/:handle/henteliste
// Det som skal hentes hos bonden i droppet, også når droppet er en annen bondes: nummer, navn, telefon, det som er i
// pakken og statusen. Tilgangen går gjennom hentestedet hennes (src/lib/ordre.ts, lesHenteliste). Lesingen logges.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await lesHentelisteWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, kilde: "bakrommet", nokkel_id: null, dropp: req.params.handle },
  })
  res.json({ henteliste: result })
}

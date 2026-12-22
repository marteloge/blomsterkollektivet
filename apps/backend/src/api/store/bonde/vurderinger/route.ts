import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lesInnboks } from "../../../../lib/vurdering"

// GET /store/bonde/vurderinger
// Innboksen til bonden: snittet, fordelingen, omtalene og tilbakemeldingene bare til henne, med svarene. Gratis på
// alle nivåer. Ingen e-postadresser til kundene.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ innboks: await lesInnboks(req.scope, bonde.id, req.locale) })
}

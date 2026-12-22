import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { blaI, krev } from "../../../../../lib/bondeapi"
import { lesSoknaderForBonde } from "../../../../../lib/droppsoknad"

// GET /bondeapi/v1/dropp/soknader?etter=&limit=   (dropp:les)
// Søknadene om dropp og utkastene, nyeste først. Nøkkelen til forhåndsvisningen er ikke med.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id } = krev(req, "dropp:les")
  const soknader = (await lesSoknaderForBonde(req.scope, bonde_id)).map(({ nokkel: _nokkel, ...soknad }) => soknad)
  const { data, neste } = blaI(req, soknader, (s) => s.id)
  res.json({ soknader: data, neste })
}

import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { blaI, krev } from "../../../../lib/bondeapi"
import { lesInnboks } from "../../../../lib/vurdering"

// GET /bondeapi/v1/vurderinger?etter=&limit=   (vurderinger:les)
// Omtalene og tilbakemeldingene bonden har fått, nyeste først, med snittet. Som innboksen i Bakrommet: fornavn og
// sted, aldri e-posten til kunden. id er omtalen («-omtale») eller tilbakemeldingen («-privat»). Svar med
// vurdering_id.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id, sprak } = krev(req, "vurderinger:les")
  const { vurderinger, ...snitt } = await lesInnboks(req.scope, bonde_id, sprak)
  const { data, neste } = blaI(req, vurderinger, (v) => v.id)
  res.json({ snitt: snitt.snitt, antall: snitt.antall, fordeling: snitt.fordeling, vurderinger: data, neste })
}

import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { z } from "@medusajs/framework/zod"
import { krev } from "../../../../../../lib/bondeapi"
import { lesInnboks } from "../../../../../../lib/vurdering"
import type { svarSkjema } from "../../../../../../workflows/vurdering/skjema"
import { apiSvarPaVurderingWorkflow } from "../../../../../../workflows/vurdering/svar"

// POST /bondeapi/v1/vurderinger/{id}/svar   (vurderinger:svar)
// Som «Svar» i Bakrommet. offentlig (standard): svaret under omtalen, som kan endres. false: på e-post til kunden,
// gjennom oss. :id er vurdering_id. Svaret logges med nøkkelen.
export async function POST(req: MedusaRequest<z.infer<typeof svarSkjema>>, res: MedusaResponse) {
  const { bonde_id, sprak, kilde, nokkel_id } = krev(req, "vurderinger:svar")
  await apiSvarPaVurderingWorkflow(req.scope).run({
    input: { bonde_id, kilde, nokkel_id, vurdering_id: req.params.id, ...req.validatedBody },
  })
  const { vurderinger } = await lesInnboks(req.scope, bonde_id, sprak)
  res.json({ vurderinger: vurderinger.filter((v) => v.vurdering_id === req.params.id) })
}

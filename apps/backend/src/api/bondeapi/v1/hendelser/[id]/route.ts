import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krev } from "../../../../../lib/bondeapi"
import type { HendelseEndring } from "../../../../../workflows/bondeside/skjema"
import { apiEndreHendelseWorkflow } from "../../../../../workflows/bondeapi/endringer"
import { lesApiHendelser } from "../les"

// PATCH /bondeapi/v1/hendelser/:id   (hendelser:skriv)
// Felt som ikke er med, blir stående. Den samme arbeidsflyten som Bakrommet.
export async function PATCH(req: MedusaRequest<HendelseEndring>, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "hendelser:skriv")
  await apiEndreHendelseWorkflow(req.scope).run({
    input: { ...req.validatedBody, id: req.params.id, bonde_id, nokkel_id, kilde },
  })
  const hendelse = (await lesApiHendelser(req.scope, bonde_id)).find((h) => h.id === req.params.id)
  res.json({ hendelse })
}

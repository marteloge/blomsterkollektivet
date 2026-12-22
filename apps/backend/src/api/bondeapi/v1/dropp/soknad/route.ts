import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krev } from "../../../../../lib/bondeapi"
import { lesSoknadForBonde } from "../../../../../lib/droppsoknad"
import { apiSokOmDroppWorkflow } from "../../../../../workflows/bondeapi/endringer"
import { droppsoknadSkjema } from "../../../../../workflows/dropp/skjema"

// POST /bondeapi/v1/dropp/soknad   (dropp:soknad)
// En søknad om et dropp, med den samme arbeidsflyten som Bakrommet. Administrator godkjenner den.
export async function POST(req: MedusaRequest<z.infer<typeof droppsoknadSkjema>>, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "dropp:soknad")
  const { result: id } = await apiSokOmDroppWorkflow(req.scope).run({
    input: { ...req.validatedBody, bonde_id, nokkel_id, kilde },
  })
  const soknad = await lesSoknadForBonde(req.scope, id, bonde_id)
  res.status(201).json({ soknad: soknad && { ...soknad, nokkel: undefined } })
}

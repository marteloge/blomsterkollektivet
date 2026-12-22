import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { abonnentFraLenke } from "../../../../../../workflows/folging/felles"
import { nyInnstillingslenkeWorkflow } from "../../../../../../workflows/folging/innstillinger"

// POST /store/varsler/innstillinger/:lenke/ny-lenke
// Ny hemmelighet: alle gamle lenker til innstillingene slutter å virke, også den som ble brukt nå. Svaret er den nye,
// som butikken går videre til. Avmeldingslenkene i e-postene virker fortsatt.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const abonnent = await abonnentFraLenke(req.scope, req.params.lenke)
  const { result } = await nyInnstillingslenkeWorkflow(req.scope).run({ input: abonnent.id })
  res.json({ lenke: result })
}

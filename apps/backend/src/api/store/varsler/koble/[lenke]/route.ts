import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { sprakFra } from "../../../../../lib/tekster"
import { bekreftKoblingWorkflow } from "../../../../../workflows/folging/kobling"

// POST /store/varsler/koble/:lenke
// Knappen på siden fra lenken «Koble varslene til kontoen din». Krever ingen innlogging: lenken er beviset for
// adressen, og den sier hvilken konto. Bare POST, så et e-postprogram som henter lenken på forhånd, ikke kobler noe.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await bekreftKoblingWorkflow(req.scope).run({
    input: { lenke: req.params.lenke, sprak: sprakFra(req.locale) },
  })
  res.json(result)
}

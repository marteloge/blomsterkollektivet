import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { sendProveWorkflow } from "../../../../workflows/folging/prove"
import type { Proveinn } from "../../../../workflows/folging/skjema"

// POST /admin/utsendinger/prove   { type, sprak }
// Sender en prøve av en e-post til den innloggede administratoren. Lokalt skrives den i loggen.
export async function POST(req: AuthenticatedMedusaRequest<Proveinn>, res: MedusaResponse) {
  const { result } = await sendProveWorkflow(req.scope).run({
    input: { ...req.validatedBody, bruker_id: req.auth_context.actor_id },
  })
  res.json(result)
}

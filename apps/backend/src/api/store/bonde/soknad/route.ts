import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesBondeForKunde } from "../../../../lib/bonde"
import { tilHandle } from "../../../../lib/handle"
import { opprettBondeWorkflow, soknadSkjema } from "../../../../workflows/bonde/opprett-bonde"

// POST /store/bonde/soknad   { merke, navn, sted, omtale?, instagram? }
// Den innloggede kunden søker om å bli bonde. Søknaden blir liggende til administrator har godkjent eller avvist den.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof soknadSkjema>>, res: MedusaResponse) {
  await opprettBondeWorkflow(req.scope).run({
    input: {
      ...req.validatedBody,
      handle: tilHandle(req.validatedBody.merke),
      kunde_id: req.auth_context.actor_id,
    },
  })
  res.status(201).json({ bonde: await lesBondeForKunde(req.scope, req.auth_context.actor_id) })
}

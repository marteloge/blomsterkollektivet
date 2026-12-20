import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesBondeForKunde } from "../../../../lib/bonde"
import { oppdaterBondeWorkflow, profilSkjema } from "../../../../workflows/bonde/oppdater-bonde"

// GET /store/bonde/meg
// Bonden den innloggede kontoen hører til, med droppene hennes. Null hvis kontoen ikke hører til noen bonde.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.json({ bonde: await lesBondeForKunde(req.scope, req.auth_context.actor_id) })
}

// POST /store/bonde/meg   { navn?, sted?, omtale?, bilde?, ..., poststed? }
// Bonden lagrer profilen sin. Felt som ikke er med, blir stående. Tomme felt tømmes.
export async function POST(req: AuthenticatedMedusaRequest<z.input<typeof profilSkjema>>, res: MedusaResponse) {
  await oppdaterBondeWorkflow(req.scope).run({
    input: { ...req.validatedBody, kunde_id: req.auth_context.actor_id },
  })
  res.json({ bonde: await lesBondeForKunde(req.scope, req.auth_context.actor_id) })
}

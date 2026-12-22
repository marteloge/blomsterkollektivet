import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesInnboks } from "../../../../../lib/foresporsel"
import { settMottakerstatusWorkflow } from "../../../../../workflows/foresporsel/status"
import type { mottakerstatusSkjema } from "../../../../../workflows/foresporsel/skjema"

// POST /store/bonde/foresporsler/:id   { status: "lest" | "svart" | "avslatt" }
// Bonden merker en forespørsel. Avslår hun, får kunden beskjed. Svaret er hele innboksen, som den er nå.
export async function POST(
  req: AuthenticatedMedusaRequest<z.output<typeof mottakerstatusSkjema>>,
  res: MedusaResponse
) {
  const { result } = await settMottakerstatusWorkflow(req.scope).run({
    input: { id: req.params.id, status: req.validatedBody.status, kunde_id: req.auth_context.actor_id },
  })
  res.json({ foresporsler: await lesInnboks(req.scope, result.bonde_id, req.locale) })
}

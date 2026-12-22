import { AuthContext, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesKasse } from "../../../../../lib/kassevisning"
import { forberedKasseWorkflow } from "../../../../../workflows/kasse/forbered-kasse"
import { leveringSkjema } from "../../../../../workflows/kasse/skjema"

type Inn<T = unknown> = MedusaRequest<T> & { auth_context?: AuthContext }

// GET /store/brett/:id/kasse
// Kassen: brettet, adressen og e-posten som er lagt inn, summen slik Medusa har regnet den, og selgeren.
// Et brett som hører til en konto, ser bare den kontoen.
export async function GET(req: Inn, res: MedusaResponse) {
  res.json({ kasse: await lesKasse(req.scope, req.params.id, req.auth_context?.actor_id || undefined) })
}

// POST /store/brett/:id/kasse   { epost?, fornavn, etternavn, adresse, postnummer, poststed, telefon? }
// Første trinn: kontrollerer brettet, lagrer adressen og legger på droppets frakt. Svarer med kassen etterpå.
export async function POST(req: Inn<z.infer<typeof leveringSkjema>>, res: MedusaResponse) {
  const kunde_id = req.auth_context?.actor_id || undefined
  await forberedKasseWorkflow(req.scope).run({
    input: { ...req.validatedBody, cart_id: req.params.id, kunde_id, locale: req.locale },
  })
  res.json({ kasse: await lesKasse(req.scope, req.params.id, kunde_id) })
}

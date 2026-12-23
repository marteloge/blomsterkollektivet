import { AuthContext, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { avsender, lagGrense, svarForMange } from "../../../../../lib/grense"
import { lesKasse } from "../../../../../lib/kassevisning"
import { rettKodeneVedBehov } from "../../../../../workflows/brett/sett-antall-pa-brett"
import { forberedKasseWorkflow } from "../../../../../workflows/kasse/forbered-kasse"
import { leveringSkjema } from "../../../../../workflows/kasse/skjema"

type Inn<T = unknown> = MedusaRequest<T> & { auth_context?: AuthContext }

// Høyst 60 lagringer av adressen per avsender og 30 per brett i timen (src/lib/grense.ts). Kunden lagrer én gang,
// eller noen få når hun retter en skrivefeil.
const TIME = 60 * 60 * 1000
const perAvsender = lagGrense(60, TIME)
const perBrett = lagGrense(30, TIME)

// GET /store/brett/:id/kasse
// Kassen: brettet, adressen og e-posten som er lagt inn, summen slik Medusa har regnet den, og selgeren.
// Et brett som hører til en konto, ser bare den kontoen. Stemmer ikke kodene lenger (rabattkoden er stoppet), rettes
// de først, så summen er den kunden skal betale.
export async function GET(req: Inn, res: MedusaResponse) {
  await rettKodeneVedBehov(req.scope, req.params.id)
  res.json({ kasse: await lesKasse(req.scope, req.params.id, req.auth_context?.actor_id || undefined) })
}

// POST /store/brett/:id/kasse   { epost?, fornavn, etternavn, adresse, postnummer, poststed, telefon? }
// Første trinn: kontrollerer brettet, lagrer adressen og legger på droppets frakt. Svarer med kassen etterpå.
export async function POST(req: Inn<z.infer<typeof leveringSkjema>>, res: MedusaResponse) {
  if (!perAvsender(avsender(req)) || !perBrett(req.params.id)) {
    return svarForMange(req, res, "feil.kasse.forMangeForsok")
  }
  const kunde_id = req.auth_context?.actor_id || undefined
  await forberedKasseWorkflow(req.scope).run({
    input: { ...req.validatedBody, cart_id: req.params.id, kunde_id, locale: req.locale },
  })
  res.json({ kasse: await lesKasse(req.scope, req.params.id, kunde_id) })
}

import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { feil } from "../../../../lib/tekster"
import { finnInvitasjon, lesSkjema } from "../../../../lib/vurdering"
import { lagreVurderingWorkflow } from "../../../../workflows/vurdering/lagre-vurdering"
import type { Vurderingsskjema } from "../../../../workflows/vurdering/skjema"

// GET /store/vurdering/:lenke
// Skjemaet fra e-posten: bonden, det som kan vurderes, og det hun har sendt før. Ingen innlogging: lenken er signert
// og gjelder bare ett kjøp. En lenke som ikke stemmer, finnes ikke.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const inv = await finnInvitasjon(req.scope, req.params.lenke)
  if (!inv) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.vurdering.fantIkke")
  }
  res.json({ vurdering: await lesSkjema(req.scope, inv, req.locale) })
}

// POST /store/vurdering/:lenke
// Sender vurderingen, eller endrer den innen 14 dager. Svaret er skjemaet slik det er lagret.
export async function POST(req: MedusaRequest<Vurderingsskjema>, res: MedusaResponse) {
  await lagreVurderingWorkflow(req.scope).run({ input: { ...req.validatedBody, lenke: req.params.lenke } })
  const inv = await finnInvitasjon(req.scope, req.params.lenke)
  res.json({ vurdering: await lesSkjema(req.scope, inv!, req.locale) })
}

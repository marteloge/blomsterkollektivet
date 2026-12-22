import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { pameldingsgrense } from "../../../lib/folging"
import { avsender, svarForMange } from "../../../lib/grense"
import { sprakFra } from "../../../lib/tekster"
import { folgWorkflow } from "../../../workflows/folging/folg"
import { abonnentForKunde } from "../../../workflows/folging/felles"
import { lesInnstillinger } from "../../../workflows/folging/innstillinger"
import type { FolgInn } from "../../../workflows/folging/skjema"

// POST /store/folg   { mal: { type, handle, slekt? }, epost?, valg?, nyhetsbrev?, hvem?, onske?, kilde?, felle? }
// Følg en bonde, en slekt, en sort eller nyhetsbrevet. Uten innlogging: med adressen, og en velkomst går med en gang.
// Svaret er det samme enten adressen fulgte fra før eller ikke. Innlogget med bevist adresse (src/workflows/folging/
// felles.ts, abonnentForKunde): ett trykk, og svaret er innstillingene, så knappen kan vise «Følger» med menyen.
// En konto som ikke har bevist adressen, følger som uten innlogging, med kontoens adresse og samme grense.
export async function POST(req: AuthenticatedMedusaRequest<FolgInn>, res: MedusaResponse) {
  const kunde_id = req.auth_context?.actor_id
  const auth_identity_id = req.auth_context?.auth_identity_id
  const bevist = kunde_id ? (await abonnentForKunde(req.scope, kunde_id, auth_identity_id)).bevist : false
  if (!bevist && !pameldingsgrense(avsender(req))) {
    svarForMange(req, res, "feil.folg.forMange")
    return
  }
  await folgWorkflow(req.scope).run({
    input: { ...req.validatedBody, kunde_id, auth_identity_id, sprak: sprakFra(req.locale) },
  })
  if (!kunde_id || !bevist) {
    res.json({ ok: true })
    return
  }
  const { abonnent } = await abonnentForKunde(req.scope, kunde_id, auth_identity_id)
  res.json({ ok: true, innstillinger: abonnent ? await lesInnstillinger(req.scope, abonnent) : null })
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../lib/bonde"
import { type Hentestedinn, lesHentestedForBonde, settHentestedWorkflow } from "../../../../../../workflows/dropp/hentested"

// GET /store/bonde/dropp/:handle/hentested
// Bondens eget hentested i droppet, adressen fra profilen til skjemaet, og hvor mange bestillinger som hentes der.
// Hovedbonden og medbøndene. Alle andre får 404.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  res.json({ hentested: await lesHentestedForBonde(req.scope, req.params.handle, bonde.id) })
}

// POST /store/bonde/dropp/:handle/hentested   { aktiv, adresse?, postnummer?, poststed?, merknad? }
// Slår «Kunder kan hente hos meg» på eller av, eller endrer stedet. Reglene står i src/workflows/dropp/hentested.ts.
export async function POST(req: AuthenticatedMedusaRequest<Hentestedinn>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await settHentestedWorkflow(req.scope).run({
    input: { ...req.validatedBody, handle: req.params.handle, bonde_id: bonde.id, kilde: "bakrommet", nokkel_id: null },
  })
  res.json({ hentested: await lesHentestedForBonde(req.scope, req.params.handle, bonde.id) })
}

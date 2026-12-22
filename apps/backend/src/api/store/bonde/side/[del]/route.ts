import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { krevGodkjentBonde, lesMinSide } from "../../../../../lib/bonde"
import { feil } from "../../../../../lib/tekster"
import { LAGRINGSDELER, type Lagringsdel } from "../../../../../workflows/bondeside/skjema"
import { lagreSidedelWorkflow } from "../../../../../workflows/bondeside/side"

// POST /store/bonde/side/:del   { verdi }
// Lagrer én del av siden (topp, tilbud, blomstene, sesongen, om, besok, kontakt, sporsmal eller utseende) og tar
// den ut av utkastet. Skjemaet for hver del står i src/api/middlewares.ts.
export async function POST(req: AuthenticatedMedusaRequest<{ verdi: unknown }>, res: MedusaResponse) {
  const del = req.params.del as Lagringsdel
  if (!LAGRINGSDELER.includes(del)) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.side.ukjentDel")
  }
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  await lagreSidedelWorkflow(req.scope).run({ input: { bonde_id: bonde.id, del, verdi: req.validatedBody.verdi } })
  res.json(await lesMinSide(req.scope, req.auth_context.actor_id, req.locale))
}

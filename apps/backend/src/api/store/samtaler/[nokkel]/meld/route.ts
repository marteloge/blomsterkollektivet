import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { finnMedNokkel } from "../../../../../lib/samtale"
import type { Meldinn } from "../../../../../workflows/samtale/skjema"
import { meldSamtaleWorkflow } from "../../../../../workflows/samtale/status"

// POST /store/samtaler/:nokkel/meld   { grunn }
// Kunden melder inn samtalen til oss.
export async function POST(req: MedusaRequest<Meldinn>, res: MedusaResponse) {
  const samtale = await finnMedNokkel(req.scope, req.params.nokkel)
  await meldSamtaleWorkflow(req.scope).run({ input: { samtale, av: "kunde", grunn: req.validatedBody.grunn } })
  res.json({ ok: true })
}

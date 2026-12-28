import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { etterAvmeldingWorkflow, lesAvmelding } from "../../../../../../workflows/folging/avmelding"
import type { EtterAvmelding } from "../../../../../../workflows/folging/skjema"

// POST /store/varsler/av/:nokkel/valg   { valg?, grunn?, tekst? }
// Valgene på avmeldingssiden: bare nye dropp, uten fristen, samlet i uka, pause i 30 dager, bare et par ganger i året,
// full avmelding, meld av alt, og angre. Og hvorfor hun meldte seg av. Svaret er siden slik den står nå.
export async function POST(req: MedusaRequest<EtterAvmelding>, res: MedusaResponse) {
  await etterAvmeldingWorkflow(req.scope).run({ input: { ...req.validatedBody, nokkel: req.params.nokkel } })
  res.json({ avmelding: await lesAvmelding(req.scope, req.params.nokkel) })
}

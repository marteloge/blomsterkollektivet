import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { finnMeldt, lesMeldteSamtaler } from "../../../../../lib/samtale"
import { behandleMeldtSamtaleWorkflow } from "../../../../../workflows/samtale/status"

// POST /admin/samtaler/:id/avvis-melding
// Marte avviser innmeldingen: samtalen står som den er og forsvinner fra listen. Svaret er listen på nytt.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const samtale = await finnMeldt(req.scope, req.params.id)
  await behandleMeldtSamtaleWorkflow(req.scope).run({ input: { samtale, handling: "avvis" } })
  res.json({ samtaler: await lesMeldteSamtaler(req.scope) })
}

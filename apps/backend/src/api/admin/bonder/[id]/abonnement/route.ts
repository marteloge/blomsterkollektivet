import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesNiva } from "../../../../../lib/niva"
import { settAbonnementSkjema, settAbonnementWorkflow } from "../../../../../workflows/abonnement/abonnement"

// GET /admin/bonder/:id/abonnement
// Nivået til bonden: det som gjelder nå, det som er valgt, datoene, prøven og andelene.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ abonnement: await lesNiva(req.scope, req.params.id) })
}

// POST /admin/bonder/:id/abonnement   { niva, provetid_til, gyldig_til, ny_prove, uten_andel? }
// Setter nivået. Datoene er dager (ÅÅÅÅ-MM-DD), og null betyr ingen slutt. Andelene følger nivået. ny_prove gir
// bonden «Prøv Pro gratis ut sesongen» tilbake. uten_andel fritar bonden for andelen vår til det tas bort.
export async function POST(req: MedusaRequest<z.output<typeof settAbonnementSkjema>>, res: MedusaResponse) {
  await settAbonnementWorkflow(req.scope).run({ input: { bonde_id: req.params.id, ...req.validatedBody } })
  res.json({ abonnement: await lesNiva(req.scope, req.params.id) })
}

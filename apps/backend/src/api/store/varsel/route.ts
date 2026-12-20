import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { meldPaVarselWorkflow, VarselInn } from "../../../workflows/dropp/meld-pa-varsel"

// POST /store/varsel   { epost, hvem, onske?, felle? }
// «Si fra til meg når et nytt dropp åpner.» Svaret er det samme enten adressen var ny eller ikke, eller fanget av fella,
// så ingen kan bruke ruten til å finne ut hvem som står på listen.
export async function POST(req: MedusaRequest<VarselInn>, res: MedusaResponse) {
  await meldPaVarselWorkflow(req.scope).run({ input: req.validatedBody })
  res.json({ ok: true })
}

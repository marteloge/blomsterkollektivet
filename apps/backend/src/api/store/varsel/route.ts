import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { pameldingsgrense } from "../../../lib/folging"
import { avsender, svarForMange } from "../../../lib/grense"
import { sprakFra } from "../../../lib/tekster"
import { folgWorkflow } from "../../../workflows/folging/folg"
import type { VarselInn } from "../../../workflows/folging/skjema"

// POST /store/varsel   { epost, hvem, onske?, felle? }
// Nyhetsbrevet fra forsiden. Det er en følging av nyhetsbrevet, med samtykke og velkomst som alt annet
// (src/workflows/folging/folg.ts). Svaret er det samme enten adressen var ny eller ikke, eller fanget av fella, så
// ingen kan bruke ruten til å finne ut hvem som står på listen. Andre trinn i skjemaet sender adressen på nytt med
// ønsket, og gir ingen ny velkomst.
export async function POST(req: MedusaRequest<VarselInn>, res: MedusaResponse) {
  if (!pameldingsgrense(avsender(req))) {
    svarForMange(req, res, "feil.folg.forMange")
    return
  }
  const { epost, hvem, onske, felle } = req.validatedBody
  await folgWorkflow(req.scope).run({
    input: { mal: { type: "nyhetsbrev" }, epost, hvem, onske, felle, kilde: "forsiden", sprak: sprakFra(req.locale) },
  })
  res.json({ ok: true })
}

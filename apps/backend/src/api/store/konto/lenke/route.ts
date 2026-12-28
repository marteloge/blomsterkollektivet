import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { avsender, lagGrense, svarForMange } from "../../../../lib/grense"
import { sprakFra } from "../../../../lib/tekster"
import { type LenkeInn, sendInnloggingslenkeWorkflow } from "../../../../workflows/konto/innlogging"

// Høyst ti lenker i timen fra samme sted (src/lib/grense.ts), og høyst én i minuttet og fem i timen til samme
// adresse, så ruten ikke kan brukes til å fylle innboksen til noen.
const perAvsender = lagGrense(10, 60 * 60 * 1000)
const perAdresseMinutt = lagGrense(1, 60 * 1000)
const perAdresseTime = lagGrense(5, 60 * 60 * 1000)

// POST /store/konto/lenke   { epost }
// «Send meg en lenke»: en lenke for innlogging uten passord (src/workflows/konto/innlogging.ts). Svaret er det samme
// enten adressen har konto eller ikke, og når adressen har fått nok lenker (da sendes ingen ny), så ingen kan bruke
// ruten til å finne ut hvem som har konto.
export async function POST(req: MedusaRequest<LenkeInn>, res: MedusaResponse) {
  if (!perAvsender(avsender(req))) {
    svarForMange(req, res, "feil.folg.forMangeKoblinger")
    return
  }
  const { epost } = req.validatedBody
  if (perAdresseMinutt(epost) && perAdresseTime(epost)) {
    await sendInnloggingslenkeWorkflow(req.scope).run({ input: { epost, sprak: sprakFra(req.locale) } })
  }
  res.json({ sendt: true })
}

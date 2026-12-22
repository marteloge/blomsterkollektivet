import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { finnMedNokkel, lesSamtale } from "../../../../lib/samtale"
import { markerSamtaleLestWorkflow } from "../../../../workflows/samtale/status"

// GET /store/samtaler/:nokkel
// Samtalen slik kunden ser den, med lenken fra e-posten. Ingen innlogging: nøkkelen er 32 tilfeldige byte, som
// pamelding.nokkel. Feil nøkkel gir 404. Markerer samtalen som lest for kunden.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const s = await finnMedNokkel(req.scope, req.params.nokkel)
  await markerSamtaleLestWorkflow(req.scope).run({ input: { samtale: s, hvem: "kunde" } })
  res.json(await lesSamtale(req.scope, { ...s, ulest_kunde: 0 }, "kunde", { locale: req.locale }))
}

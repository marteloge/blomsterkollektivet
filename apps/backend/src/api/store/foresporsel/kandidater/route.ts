import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { landFor, vurderBonder } from "../../../../lib/foresporsel"
import { sprakFra } from "../../../../lib/tekster"
import { valider } from "../../../../lib/valider"
import { kandidatSkjema } from "../../../../workflows/foresporsel/skjema"

// GET /store/foresporsel/kandidater?anledning=bryllup&sted=4010&levering=hente,levert&avstand=50&produkter=...
//   &farger=rosa,hvit&blomster=skabiosa&usproytet=1
// Bøndene som tar imot forespørsler, med hva som passer og ikke, de som passer best først (trinn 2), og slektene
// bøndene dyrker (valgene i trinn 1). Uten svar er alle med, sortert på merket.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const sok = valider(kandidatSkjema, req.query)
  res.json(await vurderBonder(req.scope, sok, landFor(sprakFra(req.locale)), req.locale))
}

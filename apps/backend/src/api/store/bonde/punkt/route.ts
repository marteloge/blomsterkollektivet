import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { feil } from "../../../../lib/tekster"
import { beregnBondepunktWorkflow, flyttBondepunktWorkflow } from "../../../../workflows/kart/bondepunkt"
import type { PunktInn } from "../../../../workflows/kart/skjema"

// Bonden kontoen hører til. Nålen gjelder også en bonde som har søkt og ikke er godkjent ennå.
const minBonde = async (req: AuthenticatedMedusaRequest) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "customer",
    fields: ["bonde.id"],
    filters: { id: req.auth_context.actor_id },
  })
  const bonde = data[0]?.bonde
  if (!bonde) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.ikkeBonde")
  }
  return bonde
}

// GET /store/bonde/punkt
// Nålen til bonden slik kundene ser den på kartet (/bonde), og hvor den står med «Bare området». Regnes ut på nytt
// her hvis grunnlaget er endret siden sist, så admin alltid viser det som gjelder etter at Besøk er lagret.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await minBonde(req)
  const { result } = await beregnBondepunktWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, med_omrade: true },
  })
  res.json(result)
}

// POST /store/bonde/punkt   { lat, lon }
// Bonden drar nålen på plass. Bare når hun viser hele adressen under Besøk.
export async function POST(req: AuthenticatedMedusaRequest<PunktInn>, res: MedusaResponse) {
  const bonde = await minBonde(req)
  const { result } = await flyttBondepunktWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, ...req.validatedBody },
  })
  res.json({ punkt: result })
}

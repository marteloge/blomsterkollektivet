import { AuthenticatedMedusaRequest, MedusaResponse, MedusaStoreRequest } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { avsender, lagGrense, svarForMange } from "../../../../../lib/grense"
import { feil, sprakFra } from "../../../../../lib/tekster"
import {
  lagrePlanlagtBrettWorkflow,
  lesPlanlagtBrett,
  type Planlagtbrettskjema,
  slettPlanlagtBrettWorkflow,
} from "../../../../../workflows/brett/planlagt-brett"

// Høyst 30 lagringer per avsender i timen (src/lib/grense.ts: telleren ligger i minnet, Redis i drift). Hun lagrer
// på nytt hver gang hun endrer brettet, så grensen er rausere enn for påmeldinger.
const underGrensen = lagGrense(30, 60 * 60 * 1000)

type Inn<T = unknown> = AuthenticatedMedusaRequest<T> & MedusaStoreRequest<T>

const hvem = (req: Inn) => ({
  handle: req.params.handle,
  nokkel: typeof req.query.nokkel === "string" && req.query.nokkel ? req.query.nokkel : undefined,
  kunde_id: req.auth_context?.actor_id || undefined,
})

// GET /store/dropp/:handle/planlagt-brett?nokkel=
// Brettet hun har lagret i droppet (med nøkkelen, ellers kontoens), slik det kan legges i handlekurven nå: linjene
// som fortsatt finnes og er igjen, og det som er fjernet eller blitt mindre.
export async function GET(req: Inn, res: MedusaResponse) {
  const plan = await lesPlanlagtBrett(req.scope, {
    ...hvem(req),
    salgskanal_id: req.publishable_key_context.sales_channel_ids[0],
  })
  if (!plan) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.planlagtBrett.fantIkke")
  }
  res.json({ plan })
}

// POST /store/dropp/:handle/planlagt-brett   { linjer, samtykke, epost?, nokkel?, felle? }
// Lagrer brettet før droppet åpner. Svaret har nøkkelen, som butikken husker, og e-posten maskert.
export async function POST(req: Inn<Planlagtbrettskjema>, res: MedusaResponse) {
  if (!underGrensen(avsender(req))) {
    svarForMange(req, res, "feil.planlagtBrett.forMange")
    return
  }
  const { felle, ...skjema } = req.validatedBody
  // Er fella fylt ut, er det en robot. Svaret ser likt ut, men ingenting lagres.
  if (felle?.trim()) {
    res.json({ plan: { nokkel: null, epost: null } })
    return
  }
  const { result } = await lagrePlanlagtBrettWorkflow(req.scope).run({
    input: { ...skjema, handle: req.params.handle, kunde_id: hvem(req).kunde_id, sprak: sprakFra(req.locale) },
  })
  res.json({ plan: result })
}

// DELETE /store/dropp/:handle/planlagt-brett?nokkel=
export async function DELETE(req: Inn, res: MedusaResponse) {
  await slettPlanlagtBrettWorkflow(req.scope).run({ input: hvem(req) })
  res.json({ slettet: true })
}

import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lesForslagForBonde, lesValgbareArter } from "../../../../lib/sortforslag"
import { foreslaSortWorkflow, sortforslagSkjema } from "../../../../workflows/plantebibliotek/sortforslag"

// GET /store/bonde/sortforslag
// Sortene bonden har foreslått, og artene hun kan legge en ny sort under.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const [forslag, arter] = await Promise.all([
    lesForslagForBonde(req.scope, bonde.id),
    lesValgbareArter(req.scope, bonde.id),
  ])
  res.json({ forslag, arter })
}

// POST /store/bonde/sortforslag   { art? | ny_art?, sort, bilder }
// Bonden legger til en sort som mangler i plantebiblioteket. Den vises ikke før administrator har godkjent den.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof sortforslagSkjema>>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result: id } = await foreslaSortWorkflow(req.scope).run({
    input: { ...req.validatedBody, bonde_id: bonde.id },
  })
  const forslag = await lesForslagForBonde(req.scope, bonde.id)
  res.status(201).json({ forslag: forslag.find((f) => f.id === id) })
}

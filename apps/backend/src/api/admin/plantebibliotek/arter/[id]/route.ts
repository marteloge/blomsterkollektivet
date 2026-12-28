import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesArterForAdmin } from "../../../../../lib/plantebibliotek-admin"
import { artrettingSkjema, rettArtWorkflow } from "../../../../../workflows/plantebibliotek/art"

// POST /admin/plantebibliotek/arter/:id   { latinsk_navn, navn, andre_navn, familie, levetid, bruk, lys, hoyde_cm_min,
//   hoyde_cm_max, planteavstand_cm, blomstring_fra, blomstring_til, herdighet, kulde, vaseliv_dager_min,
//   vaseliv_dager_max, omtale, dyrkerad }
// Administrator retter en godkjent art. Tekstene er de norske.
export async function POST(req: MedusaRequest<z.infer<typeof artrettingSkjema>>, res: MedusaResponse) {
  await rettArtWorkflow(req.scope).run({ input: { ...req.validatedBody, id: req.params.id } })
  const [art] = await lesArterForAdmin(req.scope, req.params.id)
  res.json({ art })
}

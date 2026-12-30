import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { rettSortWorkflow, sortrettingSkjema } from "../../../../../workflows/plantebibliotek/sort"

// POST /admin/plantebibliotek/sorter/:id   { navn, fullt_navn, andre_navn, serie_id, farge, nyanser,
//   blomst_cm_min, blomst_cm_max, hoyde_cm_min, hoyde_cm_max, egenskaper, omtale }
// Nyansene setter fargegruppene. En kropp med bare fargegrupper tas imot som før (de blir nyansene).
// Administrator retter en godkjent sort. Adressen og bildene rettes ikke her.
export async function POST(req: MedusaRequest<z.infer<typeof sortrettingSkjema>>, res: MedusaResponse) {
  const { result: id } = await rettSortWorkflow(req.scope).run({ input: { ...req.validatedBody, id: req.params.id } })
  res.json({ id })
}

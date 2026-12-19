import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesForslagForAdmin } from "../../../../../lib/sortforslag"
import { behandleSortforslagWorkflow, sortbehandlingSkjema } from "../../../../../workflows/plantebibliotek/sortforslag"

// POST /admin/plantebibliotek/forslag/:id   { handling: "godkjenn", sort, art?, bilder, portrett? } | { handling: "avvis", merknad? }
// Administrator godkjenner et forslag, med fakta slik hun har rettet dem, eller avviser det.
export async function POST(req: MedusaRequest<z.infer<typeof sortbehandlingSkjema>>, res: MedusaResponse) {
  await behandleSortforslagWorkflow(req.scope).run({ input: { ...req.validatedBody, id: req.params.id } })
  const forslag = await lesForslagForAdmin(req.scope)
  res.json({ forslag: forslag.find((f) => f.id === req.params.id) })
}

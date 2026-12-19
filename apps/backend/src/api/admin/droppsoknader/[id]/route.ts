import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesSoknaderForAdmin } from "../../../../lib/droppsoknad"
import {
  behandleDroppsoknadWorkflow,
  behandlingSkjema,
  leggUtDroppWorkflow,
} from "../../../../workflows/dropp/droppsoknad"

// POST /admin/droppsoknader/:id   { handling, merknad? }
// Administrator godkjenner eller avviser en søknad, sender et utkast tilbake, eller legger droppet ut.
export async function POST(req: MedusaRequest<z.infer<typeof behandlingSkjema>>, res: MedusaResponse) {
  const { handling, merknad } = req.validatedBody
  if (handling === "legg_ut") {
    await leggUtDroppWorkflow(req.scope).run({ input: { id: req.params.id } })
  } else {
    await behandleDroppsoknadWorkflow(req.scope).run({ input: { id: req.params.id, handling, merknad } })
  }
  const soknader = await lesSoknaderForAdmin(req.scope)
  res.json({ soknad: soknader.find((soknad) => soknad.id === req.params.id) })
}

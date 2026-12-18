import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { valider } from "../../lib/valider"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"

export const varselSkjema = z.object({ epost: z.string().trim().toLowerCase().pipe(z.email()) })

export type VarselInn = z.input<typeof varselSkjema>

// Tar vare på e-postadressen til en som vil ha beskjed når et nytt dropp åpner. Samme adresse lagres bare én gang.
const meldPaVarselStep = createStep(
  "meld-pa-varsel",
  async (inn: VarselInn, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const { epost } = valider(varselSkjema, inn)
    const [finnes] = await droppene.listVarsels({ epost })
    if (finnes) {
      return new StepResponse<{ ny: boolean }, string | null>({ ny: false }, null)
    }
    const varsel = await droppene.createVarsels({ epost })
    return new StepResponse<{ ny: boolean }, string | null>({ ny: true }, varsel.id)
  },
  async (id, { container }) => {
    if (id) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.deleteVarsels(id)
    }
  }
)

export const meldPaVarselWorkflow = createWorkflow("meld-pa-varsel", function (inn: VarselInn) {
  return new WorkflowResponse(meldPaVarselStep(inn))
})

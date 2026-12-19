import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"

// Bonden åpner og stenger sitt eget dropp for bestilling. Pakking og sending kommer sammen med bestillingene.
export const droppstatusSkjema = z.object({ status: z.enum(["kommer", "apent"]) })

type StatusInn = z.infer<typeof droppstatusSkjema> & { handle: string; bonde_id: string }

const settDroppstatusStep = createStep(
  "sett-droppstatus",
  async ({ handle, bonde_id, status }: StatusInn, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const { data } = await query.graph({
      entity: "dropp",
      fields: ["id", "handle", "status", "bonde.id"],
      filters: { handle },
    })
    const dropp = data[0]
    if (!dropp || dropp.bonde?.id !== bonde_id) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke droppet")
    }
    if (dropp.status !== "kommer" && dropp.status !== "apent") {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Droppet kan ikke åpnes eller stenges nå")
    }
    await droppene.updateDropps({ id: dropp.id, status })
    return new StepResponse({ handle: dropp.handle, status }, { id: dropp.id, status: dropp.status })
  },
  async (forrige, { container }) => {
    if (forrige) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.updateDropps(forrige)
    }
  }
)

export const settDroppstatusWorkflow = createWorkflow("sett-droppstatus", function (inn: StatusInn) {
  return new WorkflowResponse(settDroppstatusStep(inn))
})

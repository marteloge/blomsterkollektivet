import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { feil } from "../../lib/tekster"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"

// Bonden åpner og stenger sitt eget dropp for bestilling. «kommer» stenger for en stund, og hun kan åpne igjen.
// «pakkes» avslutter salget før fristen: brettene låses, og droppet kan ikke åpnes eller endres av henne igjen.
// Butikken spør henne før den sender det. Pakking og sending kommer sammen med bestillingene.
export const droppstatusSkjema = z.object({ status: z.enum(["kommer", "apent", "pakkes"]) })

type StatusInn = z.infer<typeof droppstatusSkjema> & { handle: string; bonde_id: string }

const settDroppstatusStep = createStep(
  "sett-droppstatus",
  async ({ handle, bonde_id, status }: StatusInn, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const { data } = await query.graph({
      entity: "dropp",
      fields: ["id", "handle", "status", "apnet_at", "bonde.id"],
      filters: { handle },
    })
    const dropp = data[0]
    if (!dropp || dropp.bonde?.id !== bonde_id) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
    }
    if (dropp.status !== "kommer" && dropp.status !== "apent") {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kanIkkeApnes")
    }
    // apnet: droppet gikk fra stengt til åpent nå. Da får følgerne beskjed (src/subscribers/folging-utsending.ts),
    // og apnet_at settes, så nattjobben vet at det er nytt.
    const apnet = status === "apent" && dropp.status !== "apent"
    await droppene.updateDropps({ id: dropp.id, status, ...(apnet ? { apnet_at: new Date() } : {}) })
    return new StepResponse(
      { handle: dropp.handle, status, id: dropp.id, apnet },
      { id: dropp.id, status: dropp.status, apnet_at: dropp.apnet_at ? new Date(dropp.apnet_at) : null }
    )
  },
  async (forrige, { container }) => {
    if (forrige) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.updateDropps(forrige)
    }
  }
)

export const settDroppstatusWorkflow = createWorkflow("sett-droppstatus", function (inn: StatusInn) {
  const svar = settDroppstatusStep(inn)
  when({ svar }, ({ svar }) => svar.apnet).then(() => {
    emitEventStep({ eventName: "dropp.apnet", data: transform({ svar }, ({ svar }) => ({ id: svar.id })) })
  })
  return new WorkflowResponse(transform({ svar }, ({ svar }) => ({ handle: svar.handle, status: svar.status })))
})

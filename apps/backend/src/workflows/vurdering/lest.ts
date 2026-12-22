import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { vurderingService } from "../../lib/vurdering"

// Bonden har sett tilbakemeldingene i innboksen. De er ikke «Nye» lenger.
const vurderingerLestStep = createStep("vurderinger-lest", async ({ bonde_id }: { bonde_id: string }, { container }) => {
  const service = vurderingService(container)
  const nye = await service.listVurderings({ bonde_id, lest_at: null }, { select: ["id"] })
  if (nye.length) {
    const na = new Date()
    await service.updateVurderings(nye.map((v) => ({ id: v.id, lest_at: na })))
  }
  return new StepResponse({ lest: nye.length })
})

export const vurderingerLestWorkflow = createWorkflow("vurderinger-lest", function (inn: { bonde_id: string }) {
  return new WorkflowResponse(vurderingerLestStep(inn))
})

import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { samtaleService } from "../../lib/samtale"
import { SLETT_ETTER_MANEDER } from "../../modules/samtale/models/felles"

// SLETTING (src/jobs/rydd-samtaler.ts): samtalene slettes med meldingene 13 måneder etter siste melding.
const ryddSamtalerStep = createStep("rydd-samtaler", async (_: void, { container }) => {
  const grense = new Date()
  grense.setMonth(grense.getMonth() - SLETT_ETTER_MANEDER)
  return new StepResponse({ slettet: await samtaleService(container).slettEldreEnn(grense) })
})

export const ryddSamtalerWorkflow = createWorkflow("rydd-samtaler", function () {
  return new WorkflowResponse(ryddSamtalerStep())
})

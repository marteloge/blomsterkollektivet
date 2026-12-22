import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import type { Maltype } from "../../modules/folging/models/felles"
import { folgingene } from "./felles"

// Et mål som ikke kan følges lenger: en bonde som er avvist eller tatt bort. Følgingene avsluttes, så de ikke gir
// e-post, og vises ikke i innstillingene. Det er ikke hennes nei, så det lagres ikke noe samtykke. Det som venter
// på å bli sendt om bonden, hoppes over når jobben ser at følgingen er avsluttet.
const avsluttFolgingerStep = createStep(
  "avslutt-folginger",
  async ({ mal_type, mal_id }: { mal_type: Maltype; mal_id: string }, { container }) => {
    const tjeneste = folgingene(container)
    const aktive = await tjeneste.listFolgings({ mal_type, mal_id, avsluttet_at: null }, { select: ["id"], take: null })
    if (aktive.length) {
      const na = new Date()
      await tjeneste.updateFolgings(aktive.map((f) => ({ id: f.id, avsluttet_at: na })))
    }
    return new StepResponse(aktive.length, aktive.map((f) => f.id))
  },
  async (ider, { container }) => {
    if (ider?.length) {
      await folgingene(container).updateFolgings(ider.map((id) => ({ id, avsluttet_at: null })))
    }
  }
)

export const avsluttFolgingerWorkflow = createWorkflow(
  "avslutt-folginger",
  function (inn: { mal_type: Maltype; mal_id: string }) {
    return new WorkflowResponse(avsluttFolgingerStep(inn))
  }
)

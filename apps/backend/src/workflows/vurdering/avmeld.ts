import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { feil } from "../../lib/tekster"
import { finnInvitasjon, vurderingService } from "../../lib/vurdering"

// AVMELDING fra e-postene som ber om en vurdering, med lenken i e-posten. Gjelder adressen for alle kjøp. Den samme
// lenken virker for å melde seg av, også etter at den er for gammel til å skrive en vurdering.

const avmeldVurderingsepostStep = createStep("avmeld-vurderingsepost", async ({ lenke }: { lenke: string }, { container }) => {
  const inv = await finnInvitasjon(container, lenke)
  if (!inv) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.vurdering.fantIkke")
  }
  const service = vurderingService(container)
  const epost = inv.epost.toLowerCase()
  const [finnes] = await service.listVurderingAvmeldings({ epost })
  if (!finnes) {
    await service.createVurderingAvmeldings({ epost })
  }
  return new StepResponse({ avmeldt: true })
})

export const avmeldVurderingsepostWorkflow = createWorkflow("avmeld-vurderingsepost", function (inn: { lenke: string }) {
  return new WorkflowResponse(avmeldVurderingsepostStep(inn))
})

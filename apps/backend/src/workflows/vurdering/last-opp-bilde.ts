import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { lagreBilde, type bildeSkjema } from "../../lib/bilder"
import { feil } from "../../lib/tekster"
import { BILDER_PER_LENKE, finnInvitasjon, lenkestatus, vurderingService } from "../../lib/vurdering"
import type { z } from "@medusajs/framework/zod"

// ET BILDE til vurderingen, lastet opp fra skjemaet med lenken. Det lagres i fillageret som bondens bilder
// (src/lib/bilder.ts), og adressen huskes på invitasjonen, så bare bilder herfra kan stå i vurderingen. Kunden har
// gitt oss lov til å vise det med omtalen (står ved knappen). Høyst 40 bilder per lenke.

type Inn = { lenke: string; bilde: z.infer<typeof bildeSkjema> }

const lastOppVurderingsbildeStep = createStep("last-opp-vurderingsbilde", async (inn: Inn, { container }) => {
  const inv = await finnInvitasjon(container, inn.lenke)
  if (!inv) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.vurdering.fantIkke")
  }
  const { status } = lenkestatus(inv)
  if (status === "utlopt" || status === "lest") {
    throw feil(MedusaError.Types.NOT_ALLOWED, status === "utlopt" ? "feil.vurdering.utlopt" : "feil.vurdering.kanIkkeEndre")
  }
  if (inv.bilder.length >= BILDER_PER_LENKE) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.vurdering.bildegrense")
  }
  const url = await lagreBilde(container, inn.bilde)
  if (!(await vurderingService(container).leggTilBilde(inv.id, url, BILDER_PER_LENKE))) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.vurdering.bildegrense")
  }
  return new StepResponse({ url })
})

export const lastOppVurderingsbildeWorkflow = createWorkflow("last-opp-vurderingsbilde", function (inn: Inn) {
  return new WorkflowResponse(lastOppVurderingsbildeStep(inn))
})

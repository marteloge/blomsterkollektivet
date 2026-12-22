import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendBehandlet } from "../../lib/epost/vurdering"
import { feil } from "../../lib/tekster"
import { lesBondeTilVurdering, vurderingService } from "../../lib/vurdering"

// MARTE SER PÅ EN MELDT OMTALE (Medusa admin, /app/vurderinger). «fjern»: omtalen forsvinner fra siden, og grunnen
// lagres på omtalen og meldingen. «behold»: den står videre. Bare vi kan fjerne en omtale (docs/vurderinger.md).
// Snittet regnes ut på nytt. Bonden får vite utfallet, og kunden får vite at omtalen hennes er fjernet.

type Inn = { vurdering_id: string; handling: "fjern" | "behold"; grunn: string | null }

const behandleMeldtVurderingStep = createStep("behandle-meldt-vurdering", async (inn: Inn, { container }) => {
  const service = vurderingService(container)
  const [v] = await service.listVurderings({ id: inn.vurdering_id })
  if (!v || v.status !== "meldt") {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.vurdering.ikkeMeldt")
  }
  if (inn.handling === "fjern" && !inn.grunn) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.vurdering.manglerGrunn")
  }
  const na = new Date()
  const fjern = inn.handling === "fjern"
  await service.updateVurderings({
    id: v.id,
    status: fjern ? "fjernet" : "synlig",
    ...(fjern ? { fjernet_grunn: inn.grunn, fjernet_at: na } : {}),
  })
  const apne = await service.listVurderingMeldings({ vurdering_id: v.id, status: "apen" })
  if (apne.length) {
    await service.updateVurderingMeldings(
      apne.map((m) => ({
        id: m.id,
        status: fjern ? ("fjernet" as const) : ("beholdt" as const),
        behandlet_at: na,
        behandlet_grunn: inn.grunn,
      }))
    )
  }
  await service.regnSnitt([
    { gjelder_type: "bonde", gjelder_id: v.bonde_id },
    ...(v.gjelder_type === "sort" ? [{ gjelder_type: "sort" as const, gjelder_id: v.gjelder_id }] : []),
  ])
  const [inv] = await service.listVurderingInvitasjons({ id: v.invitasjon_id })
  const bonde = await lesBondeTilVurdering(container, v.bonde_id)
  if (bonde) {
    await sendBehandlet(container, { bonde, vurdering: v, inv: inv ?? null, fjernet: fjern, grunn: inn.grunn })
  }
  return new StepResponse({ ok: true })
})

export const behandleMeldtVurderingWorkflow = createWorkflow("behandle-meldt-vurdering", function (inn: Inn) {
  return new WorkflowResponse(behandleMeldtVurderingStep(inn))
})

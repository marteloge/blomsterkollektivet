import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendMeldtTilAdmin } from "../../lib/epost/vurdering"
import { feil } from "../../lib/tekster"
import { erOffentlig, lesBondeTilVurdering, vurderingService } from "../../lib/vurdering"
import type { MELDEGRUNNER } from "../../modules/vurdering/models/felles"
import type { Vurderingsrad } from "../../modules/vurdering/service"

// MELD TIL OSS: bonden mener en omtale bryter reglene. Omtalen står på siden mens vi ser på den (status «meldt»), og
// vi får e-post og et varsel i Medusa admin. Bare omtaler på siden, og én melding om gangen.

type Inn = { bonde_id: string; vurdering_id: string; grunn: (typeof MELDEGRUNNER)[number]; tekst: string | null }

const meldVurderingStep = createStep(
  "meld-vurdering",
  async (inn: Inn, { container }) => {
    const service = vurderingService(container)
    const [v] = await service.listVurderings({ id: inn.vurdering_id, bonde_id: inn.bonde_id })
    if (!v || v.status === "fjernet") {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.vurdering.fantIkke")
    }
    if (v.status === "meldt") {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.vurdering.alleredeMeldt")
    }
    if (!erOffentlig(v)) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.vurdering.kanIkkeMeldes")
    }
    const melding = await service.createVurderingMeldings({
      vurdering_id: v.id,
      bonde_id: inn.bonde_id,
      grunn: inn.grunn,
      tekst: inn.tekst,
    })
    await service.updateVurderings({ id: v.id, status: "meldt" })
    return new StepResponse({ v, melding_id: melding.id }, { id: v.id, melding_id: melding.id })
  },
  async (laget, { container }) => {
    if (laget) {
      const service = vurderingService(container)
      await service.deleteVurderingMeldings(laget.melding_id)
      await service.updateVurderings({ id: laget.id, status: "synlig" })
    }
  }
)

const varsleOmMeldtVurderingStep = createStep(
  "varsle-om-meldt-vurdering",
  async (inn: { inn: Inn; v: Vurderingsrad }, { container }) => {
    const bonde = await lesBondeTilVurdering(container, inn.inn.bonde_id)
    if (bonde) {
      await sendMeldtTilAdmin(container, { bonde, vurdering: inn.v, grunn: inn.inn.grunn, tekst: inn.inn.tekst })
    }
    return new StepResponse(null)
  }
)

export const meldVurderingWorkflow = createWorkflow("meld-vurdering", function (inn: Inn) {
  const { v } = meldVurderingStep(inn)
  varsleOmMeldtVurderingStep({ inn, v })
  return new WorkflowResponse({ ok: true })
})

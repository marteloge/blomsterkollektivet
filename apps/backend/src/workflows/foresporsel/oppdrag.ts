import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { krevGodkjentBonde } from "../../lib/bonde"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import type { Oppdrag } from "./skjema"

// DET BONDEN TAR AV OPPDRAG (/admin/profil, «Forespørsler»): anledninger, produkter, henting, levering, posten og
// sprøyting. Det avgjør hvilke forespørsler hun passer til. Alle feltene sendes hver gang.

type Inn = Oppdrag & { kunde_id: string }

const lagreOppdragStep = createStep(
  "lagre-oppdrag",
  async ({ kunde_id, ...oppdrag }: Inn, { container }) => {
    const { id } = await krevGodkjentBonde(container, kunde_id)
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const [forrige] = await bonder.listBondes(
      { id },
      {
        select: [
          "id", "foresporsler", "anledninger", "produkter", "henting", "leveringsradius_km", "sender_med_posten",
          "sproyter",
        ],
      }
    )
    await bonder.updateBondes({ id, ...oppdrag })
    return new StepResponse({ id }, forrige)
  },
  async (forrige, { container }) => {
    if (forrige) {
      const bonder: BondeService = container.resolve(BONDE_MODULE)
      await bonder.updateBondes(forrige)
    }
  }
)

export const lagreOppdragWorkflow = createWorkflow("lagre-oppdrag", function (inn: Inn) {
  return new WorkflowResponse(lagreOppdragStep(inn))
})

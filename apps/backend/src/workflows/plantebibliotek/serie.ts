import { MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { valider } from "../../lib/valider"
import { PLANTEBIBLIOTEK_MODULE } from "../../modules/plantebibliotek"
import type PlantebibliotekService from "../../modules/plantebibliotek/service"
import { OVERSETTBARE } from "./oversettelse"
import { valgfri } from "./skjema"

// ADMINISTRATOR RETTER EN SERIE: navnet, omtalen og foredleren. Omtalen her er den norske, oversettelsene rettes
// for seg. Adressen (handle) står fast. Sortenes fulle navn («Banana Scoop») står på sortene og endres ikke her.

export const serierettingSkjema = z.object({
  navn: z.string().trim().min(1).max(60),
  omtale: valgfri(OVERSETTBARE.planteserie.omtale),
  foredler: valgfri(80),
})

type Retting = z.infer<typeof serierettingSkjema> & { id: string }

const rettSerieStep = createStep(
  "rett-serie",
  async ({ id, ...inn }: Retting, { container }) => {
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const retting = valider(serierettingSkjema, inn)
    const serie = await bibliotek.retrievePlanteserie(id, { relations: ["sorter"] }).catch(() => null)
    if (!serie) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke serien")
    }
    const forrige = { id, navn: serie.navn, omtale: serie.omtale, foredler: serie.foredler }
    await bibliotek.updatePlanteseries({ id, ...retting })
    // Søket har seriens navn i dokumentet for hver sort i serien.
    return new StepResponse(
      serie.sorter.map((sort) => sort.id),
      forrige
    )
  },
  async (forrige, { container }) => {
    if (forrige) {
      const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
      await bibliotek.updatePlanteseries(forrige)
    }
  }
)

export const rettSerieWorkflow = createWorkflow("rett-serie", function (inn: Retting) {
  const sort_ids = rettSerieStep(inn)
  when({ sort_ids }, ({ sort_ids }) => sort_ids.length > 0).then(() => {
    emitEventStep({
      eventName: "plantesort.updated",
      data: transform({ sort_ids }, ({ sort_ids }) => sort_ids.map((id) => ({ id }))),
    })
  })
  return new WorkflowResponse(transform({ inn }, ({ inn }) => inn.id))
})

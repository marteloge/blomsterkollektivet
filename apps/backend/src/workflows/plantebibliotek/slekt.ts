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
import { handle, valgfri } from "./skjema"

// ADMINISTRATOR RETTER EN SLEKT: navnet, adressen, andre navn og omtalen. Adressen er ordet i /blomst/<slekt>,
// og alle sortene i slekten ligger under den. Rettes den, slutter gamle lenker og trykte QR-koder å virke.
// Det finnes ingen videresending fra gamle adresser ennå, så siden i admin sier fra før hun lagrer.

export const slektrettingSkjema = z.object({
  handle,
  navn: z.string().trim().min(1).max(60),
  andre_navn: z.array(z.string().trim().min(1).max(60)).max(20),
  omtale: valgfri(3000),
})

type Retting = z.infer<typeof slektrettingSkjema> & { id: string }

const rettSlektStep = createStep(
  "rett-slekt",
  async ({ id, ...inn }: Retting, { container }) => {
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const retting = valider(slektrettingSkjema, inn)
    const slekt = await bibliotek.retrievePlanteslekt(id, { relations: ["arter", "arter.sorter"] }).catch(() => null)
    if (!slekt) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke slekten")
    }
    const [tatt] = await bibliotek.listPlanteslekts({ handle: retting.handle }, { take: 1 })
    if (tatt && tatt.id !== slekt.id) {
      throw new MedusaError(
        MedusaError.Types.DUPLICATE_ERROR,
        `Adressen ${retting.handle} er tatt av slekten ${tatt.navn}`
      )
    }
    await bibliotek.updatePlanteslekts({ id, ...retting })
    const forrige = {
      id,
      handle: slekt.handle,
      navn: slekt.navn,
      andre_navn: slekt.andre_navn,
      omtale: slekt.omtale,
    }
    // Søket har navnene til slekten i dokumentet for hver sort, så sortene må indekseres på nytt.
    const sort_ids = slekt.arter.flatMap((art) => art.sorter.map((sort) => sort.id))
    return new StepResponse(sort_ids, forrige)
  },
  async (forrige, { container }) => {
    if (forrige) {
      const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
      await bibliotek.updatePlanteslekts(forrige)
    }
  }
)

export const rettSlektWorkflow = createWorkflow("rett-slekt", function (inn: Retting) {
  const sort_ids = rettSlektStep(inn)
  when({ sort_ids }, ({ sort_ids }) => sort_ids.length > 0).then(() => {
    emitEventStep({
      eventName: "plantesort.updated",
      data: transform({ sort_ids }, ({ sort_ids }) => sort_ids.map((id) => ({ id }))),
    })
  })
  return new WorkflowResponse(transform({ inn }, ({ inn }) => inn.id))
})

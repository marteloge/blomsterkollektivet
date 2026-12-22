import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { norsk } from "../../lib/tekster"
import { BONDE_MODULE } from "../../modules/bonde"
import { ONSKEFUNKSJONER } from "../../modules/bonde/models/onske"
import type BondeService from "../../modules/bonde/service"

// ØNSKENE: «Jeg vil ha dette» på kortene som kommer i admin. Ett ønske per bonde og funksjon. Å trykke igjen
// gjør ingenting, så knappen tåler å bli trykket to ganger.

export const onskeSkjema = z.object({
  funksjon: z
    .string()
    .refine((verdi) => (ONSKEFUNKSJONER as readonly string[]).includes(verdi), {
      message: norsk("skjema.side.ugyldigValg"),
    })
    .transform((verdi) => verdi as (typeof ONSKEFUNKSJONER)[number]),
})

type Inn = { bonde_id: string; funksjon: (typeof ONSKEFUNKSJONER)[number] }

const leggTilOnskeStep = createStep(
  "legg-til-onske",
  async ({ bonde_id, funksjon }: Inn, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const [finnes] = await bonder.listOnskes({ bonde_id, funksjon }, { select: ["id"], take: 1 })
    if (finnes) {
      return new StepResponse(undefined, null)
    }
    const nytt = await bonder.createOnskes({ bonde_id, funksjon })
    return new StepResponse(undefined, nytt.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDE_MODULE) as BondeService).deleteOnskes(id)
    }
  }
)

export const leggTilOnskeWorkflow = createWorkflow("legg-til-onske", function (inn: Inn) {
  return new WorkflowResponse(leggTilOnskeStep(inn))
})

// Bonden angrer. Fantes ikke ønsket, er det ingenting å gjøre.
const fjernOnskeStep = createStep(
  "fjern-onske",
  async ({ bonde_id, funksjon }: Inn, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const [finnes] = await bonder.listOnskes({ bonde_id, funksjon }, { select: ["id"], take: 1 })
    if (!finnes) {
      return new StepResponse(undefined, null)
    }
    await bonder.deleteOnskes(finnes.id)
    return new StepResponse(undefined, { bonde_id, funksjon })
  },
  async (forrige, { container }) => {
    if (forrige) {
      await (container.resolve(BONDE_MODULE) as BondeService).createOnskes(forrige)
    }
  }
)

export const fjernOnskeWorkflow = createWorkflow("fjern-onske", function (inn: Inn) {
  return new WorkflowResponse(fjernOnskeStep(inn))
})

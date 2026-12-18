import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { Modules } from "@medusajs/framework/utils"
import {
  createRemoteLinkStep,
  createStockLocationsWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { LAND } from "../../lib/butikk"
import { valider } from "../../lib/valider"
import { BONDE_MODULE } from "../../modules/bonde"
import { BONDESTATUSER } from "../../modules/bonde/models/bonde"
import type BondeService from "../../modules/bonde/service"

const handle = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Bare små bokstaver, tall og bindestrek")

export const bondeSkjema = z.object({
  handle,
  merke: z.string().min(1),
  navn: z.string().min(1),
  sted: z.string().min(1),
  omtale: z.string().optional(),
  bilde: z.string().optional(),
  bilde_fokus: z.string().optional(),
  bilde_zoom: z.number().positive().optional(),
  instagram: z.string().optional(),
  status: z.enum(BONDESTATUSER).default("soknad"),
})

export type BondeInn = z.input<typeof bondeSkjema>

const opprettBondeStep = createStep(
  "opprett-bonde",
  async (inn: BondeInn, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const bonde = await bonder.createBondes(valider(bondeSkjema, inn))
    return new StepResponse(bonde, bonde.id)
  },
  async (id, { container }) => {
    if (id) {
      const bonder: BondeService = container.resolve(BONDE_MODULE)
      await bonder.deleteBondes(id)
    }
  }
)

// Legger inn en bonde med sitt eget lagersted. Lageret er der varene i droppene hennes står, og det hun sender fra.
// Lagerstedet kobles til butikkens salgskanal, ellers regnes ikke varene som tilgjengelige i butikken.
export const opprettBondeWorkflow = createWorkflow("opprett-bonde", function (inn: BondeInn) {
  const bonde = opprettBondeStep(inn)

  const lagersteder = createStockLocationsWorkflow.runAsStep({
    input: transform({ bonde }, ({ bonde }) => ({
      locations: [{ name: bonde.merke, address: { address_1: "", city: bonde.sted, country_code: LAND.toUpperCase() } }],
    })),
  })

  const { data: butikker } = useQueryGraphStep({ entity: "store", fields: ["default_sales_channel_id"] })
  linkSalesChannelsToStockLocationWorkflow.runAsStep({
    input: transform({ lagersteder, butikker }, ({ lagersteder, butikker }) => ({
      id: lagersteder[0].id,
      add: butikker.flatMap((butikk) => (butikk.default_sales_channel_id ? [butikk.default_sales_channel_id] : [])),
    })),
  })

  createRemoteLinkStep(
    transform({ bonde, lagersteder }, ({ bonde, lagersteder }) => [
      { [BONDE_MODULE]: { bonde_id: bonde.id }, [Modules.STOCK_LOCATION]: { stock_location_id: lagersteder[0].id } },
    ])
  )

  return new WorkflowResponse(bonde)
})

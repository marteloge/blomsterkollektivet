import { z } from "@medusajs/framework/zod"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import {
  createRemoteLinkStep,
  createStockLocationsWorkflow,
  emitEventStep,
  linkSalesChannelsToStockLocationWorkflow,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { LAND } from "../../lib/butikk"
import { BONDE_MODULE } from "../../modules/bonde"
import { BONDESTATUSER } from "../../modules/bonde/models/bonde"
import type BondeService from "../../modules/bonde/service"

export const behandlingSkjema = z.object({ status: z.enum(BONDESTATUSER) })

type BehandlingInn = { bonde_id: string; status: (typeof BONDESTATUSER)[number] }

const settBondestatusStep = createStep(
  "sett-bondestatus",
  async ({ bonde_id, status }: BehandlingInn, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const { data } = await query.graph({
      entity: "bonde",
      fields: ["id", "merke", "sted", "status", "stock_location.id", "dropps.id"],
      filters: { id: bonde_id },
    })
    const bonde = data[0]
    if (!bonde) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke bonden")
    }
    if (status !== "godkjent" && bonde.dropps?.length) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `${bonde.merke} har dropp, og må være godkjent`)
    }
    // Det samme gjelder en medbonde med sorter i en annens dropp (droppvare.eier_id): bare hun endrer dem, og det kan
    // hun ikke uten å være godkjent. Da ville de stått til salgs uten at noen kunne ta dem ut.
    if (status !== "godkjent") {
      const { data: sorter } = await query.graph({ entity: "droppvare", fields: ["id"], filters: { eier_id: bonde_id } })
      if (sorter.length) {
        throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `${bonde.merke} har sorter i et dropp, og må være godkjent`)
      }
    }
    await bonder.updateBondes({ id: bonde.id, status })
    return new StepResponse(
      { id: bonde.id, merke: bonde.merke, sted: bonde.sted, status, har_lagersted: !!bonde.stock_location },
      { id: bonde.id, status: bonde.status }
    )
  },
  async (forrige, { container }) => {
    if (forrige) {
      const bonder: BondeService = container.resolve(BONDE_MODULE)
      await bonder.updateBondes(forrige)
    }
  }
)

// Godkjenner eller avviser en bonde. Første gang hun godkjennes, får hun sitt eget lagersted: der står varene i
// droppene hennes, og det er det hun sender fra. Lagerstedet kobles til butikkens salgskanal, ellers regnes ikke
// varene som tilgjengelige i butikken.
export const behandleBondeWorkflow = createWorkflow("behandle-bonde", function (inn: BehandlingInn) {
  const bonde = settBondestatusStep(inn)

  when({ bonde }, ({ bonde }) => bonde.status === "godkjent" && !bonde.har_lagersted).then(() => {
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
  })

  // Bonden får svaret (src/subscribers/varsle-bonde.ts).
  emitEventStep({ eventName: "bonde.behandlet", data: transform({ bonde }, ({ bonde }) => ({ id: bonde.id })) })
  return new WorkflowResponse(bonde)
})

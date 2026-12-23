import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createCartWorkflow, createRemoteLinkStep } from "@medusajs/medusa/core-flows"
import { kanBestilles } from "../../lib/fase"
import { VALUTA } from "../../lib/butikk"
import { feil } from "../../lib/tekster"
import { finnApenBestilling } from "../../lib/tillegg"
import { DROPP_MODULE } from "../../modules/dropp"
import { gjorTilTilleggWorkflow } from "../kasse/tillegg"

// Er kunden logget inn, blir brettet hennes med en gang. Ellers blir det hennes når hun logger inn.
// Har den innloggede kunden alt en åpen bestilling i droppet, blir brettet et tillegg til den, uten ny frakt
// (src/lib/tillegg.ts).
type BrettInn = { dropp: string; salgskanal_id: string; kunde_id?: string; locale?: string | null }

const finnAapentDroppStep = createStep("finn-aapent-dropp", async ({ dropp: handle, kunde_id }: BrettInn, { container }) => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: droppene } = await query.graph({
    entity: "dropp",
    fields: ["id", "status", "frist_at", "stenger_at"],
    filters: { handle },
  })
  const dropp = droppene[0]
  if (!dropp) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppetMedAdresse", { handle })
  }
  if (!kanBestilles(dropp)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.ikkeApent")
  }
  const { data: regioner } = await query.graph({
    entity: "region",
    fields: ["id"],
    filters: { currency_code: VALUTA },
  })
  const apen = kunde_id ? await finnApenBestilling(container, dropp.id, { kunde_id }) : null
  return new StepResponse({ dropp_id: dropp.id, region_id: regioner[0].id, apen_bestilling: apen?.id ?? null })
})

// Lager et tomt brett i et åpent dropp: en handlekurv i Medusa som er lenket til droppet.
export const opprettBrettWorkflow = createWorkflow("opprett-brett", function (inn: BrettInn) {
  const funnet = finnAapentDroppStep(inn)
  const kurv = createCartWorkflow.runAsStep({
    input: transform({ inn, funnet }, ({ inn, funnet }) => ({
      region_id: funnet.region_id,
      currency_code: VALUTA,
      sales_channel_id: inn.salgskanal_id,
      customer_id: inn.kunde_id,
    })),
  })
  createRemoteLinkStep(
    transform({ funnet, kurv }, ({ funnet, kurv }) => [
      { [DROPP_MODULE]: { dropp_id: funnet.dropp_id }, [Modules.CART]: { cart_id: kurv.id } },
    ])
  )
  when("tillegg-til-apen-bestilling", { funnet }, ({ funnet }) => !!funnet.apen_bestilling).then(() => {
    gjorTilTilleggWorkflow.runAsStep({
      input: transform({ inn, funnet, kurv }, ({ inn, funnet, kurv }) => ({
        order_id: funnet.apen_bestilling!,
        kunde_id: inn.kunde_id,
        brett_id: kurv.id,
        salgskanal_id: inn.salgskanal_id,
        locale: inn.locale,
      })),
    })
  })
  return new WorkflowResponse(transform({ kurv }, ({ kurv }) => ({ id: kurv.id })))
})

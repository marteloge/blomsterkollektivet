import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"
import { kanBestilles } from "../../lib/fase"
import { folgingene } from "./felles"

// HENDELSENE som kommer av tiden, ikke av at noen trykker: et dropp som skal åpne, og en frist som nærmer seg.
// Jobbene i src/jobs kjører disse.

const DOGN = 24 * 60 * 60 * 1000
const DAGER_FOR_FRIST = 3

// ÅPNE DROPP: et planlagt eller kommende dropp med apner_at passert blir åpent, og sender dropp.apnet, som når bonden
// åpner det selv. Et dropp som er stengt (fristen passert, og Lukker for pakking passert når den er satt), åpnes ikke.
const apneDroppStep = createStep(
  "apne-dropp",
  async (_: void, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const na = new Date()
    const klare = (
      await droppene.listDropps(
        { status: ["planlagt", "kommer"], apner_at: { $lte: na } },
        { select: ["id", "status", "frist_at", "stenger_at", "apnet_at"], take: null }
      )
    ).filter((d) => kanBestilles({ ...d, status: "apent" }, na.getTime()))
    if (klare.length) {
      await droppene.updateDropps(klare.map((d) => ({ id: d.id, status: "apent" as const, apnet_at: na })))
    }
    return new StepResponse(
      klare.map((d) => ({ id: d.id })),
      klare.map((d) => ({ id: d.id, status: d.status, apnet_at: d.apnet_at }))
    )
  },
  async (forrige, { container }) => {
    if (forrige?.length) {
      await (container.resolve(DROPP_MODULE) as DroppService).updateDropps(forrige)
    }
  }
)

export const apneDroppPaTidWorkflow = createWorkflow("apne-dropp-pa-tid", function () {
  const apnet = apneDroppStep()
  when({ apnet }, ({ apnet }) => apnet.length > 0).then(() => {
    emitEventStep({ eventName: "dropp.apnet", data: apnet })
  })
  return new WorkflowResponse(transform({ apnet }, ({ apnet }) => apnet.length))
})

// FRISTEN NÆRMER SEG: åpne dropp med frist innen tre dager, som ikke har fått utsendingen ennå, sender
// dropp.frist_snart. Utsendingen er unik, så hendelsen gir e-post én gang per dropp.
const fristSnartStep = createStep("frist-snart", async (_: void, { container }) => {
  const droppene: DroppService = container.resolve(DROPP_MODULE)
  const na = Date.now()
  const dropp = await droppene.listDropps(
    { status: "apent", frist_at: { $gt: new Date(na), $lte: new Date(na + DAGER_FOR_FRIST * DOGN) } },
    { select: ["id"], take: null }
  )
  const finnes = dropp.length
    ? await folgingene(container).listUtsendings(
        { type: "frist_snart", kilde_type: "dropp", kilde_id: dropp.map((d) => d.id) },
        { select: ["kilde_id"], take: null }
      )
    : []
  const har = new Set(finnes.map((u) => u.kilde_id))
  return new StepResponse(dropp.filter((d) => !har.has(d.id)).map((d) => ({ id: d.id })))
})

export const meldFristSnartWorkflow = createWorkflow("meld-frist-snart", function () {
  const dropp = fristSnartStep()
  when({ dropp }, ({ dropp }) => dropp.length > 0).then(() => {
    emitEventStep({ eventName: "dropp.frist_snart", data: dropp })
  })
  return new WorkflowResponse(transform({ dropp }, ({ dropp }) => dropp.length))
})

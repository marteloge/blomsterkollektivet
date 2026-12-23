import { MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { sammeNokkel } from "../../lib/kasse"
import { lesBestilling, lesOrdre } from "../../lib/kassevisning"
import { avnokkelStemmer, DROPPVARSEL_VERSJON } from "../../lib/kjopervarsel"
import { feil } from "../../lib/tekster"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"

// E-POST TIL DEM SOM HAR BESTILT I ET ÅPENT DROPP (docs/forste-dropp-betaling.md, del 4)
//
// To e-poster, begge om at kunden kan legge til på bestillingen sin uten ny frakt (src/lib/tillegg.ts):
//   «Mer er lagt til»:  bonden har lagt til en sort, eller fylt på en som var utsolgt (dropp.fylt_pa fra
//                       src/workflows/dropp/endre-dropp.ts). Høyst én per bestilling i døgnet.
//   «Stenger snart»:    tre dager før fristen, én gang per dropp (dropp.frist_kjopere herfra).
//
// De går bare til den som har sagt ja, og som har en betalt bestilling som ikke er pakket. Kunden sier ja med
// avkryssingen i kassen, og slår av eller på med knappen på kvitteringen, som hver e-post lenker til. Valget står
// på bestillingen (ordre.metadata.droppvarsel) og gjelder bare dette droppet. E-postene sendes fra abonnentene i
// src/subscribers.

const DOGN = 24 * 60 * 60 * 1000
const DAGER_FOR_FRIST = 3

// Åpne dropp med frist innen tre dager, som ikke har fått e-posten ennå. De merkes her, så den går én gang.
const fristForKjopereStep = createStep(
  "frist-for-kjopere",
  async (_: void, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const na = Date.now()
    const dropp = await droppene.listDropps(
      { status: "apent", kjopere_varslet_at: null, frist_at: { $gt: new Date(na), $lte: new Date(na + DAGER_FOR_FRIST * DOGN) } },
      { select: ["id"], take: null }
    )
    if (dropp.length) {
      await droppene.updateDropps(dropp.map((d) => ({ id: d.id, kjopere_varslet_at: new Date(na) })))
    }
    const ider = dropp.map((d) => d.id)
    return new StepResponse(
      ider.map((id) => ({ id })),
      ider
    )
  },
  async (ider, { container }) => {
    if (ider?.length) {
      await (container.resolve(DROPP_MODULE) as DroppService).updateDropps(ider.map((id) => ({ id, kjopere_varslet_at: null })))
    }
  }
)

export const meldFristTilKjopereWorkflow = createWorkflow("meld-frist-til-kjopere", function () {
  const dropp = fristForKjopereStep()
  when({ dropp }, ({ dropp }) => dropp.length > 0).then(() => {
    emitEventStep({ eventName: "dropp.frist_kjopere", data: dropp })
  })
  return new WorkflowResponse(transform({ dropp }, ({ dropp }) => dropp.length))
})

// KUNDEN SLÅR E-POSTEN AV ELLER PÅ. Kontoen som eier bestillingen, eller den som har nøkkelen fra e-posten, som for
// kvitteringen. order_id kan være bestillingen eller et tillegg til den. Valget står på bestillingen, og et ja med
// versjonen av teksten hun så (src/lib/kjopervarsel.ts). avnokkel er lenken nederst i e-postene til kjøperne
// (src/api/varsler/bestilling): den kan bare slå av.
type VarselInn = { order_id: string; kunde_id?: string; nokkel?: string; avnokkel?: string; pa: boolean }

const settDroppvarselStep = createStep(
  "sett-droppvarsel",
  async (inn: VarselInn, { container }) => {
    const ordre = await lesOrdre(container, inn.order_id)
    const sin = !!ordre && !!inn.kunde_id && ordre.customer_id === inn.kunde_id
    const av = !inn.pa && !!ordre && avnokkelStemmer(inn.avnokkel, ordre)
    const bestilling =
      ordre && (sin || sammeNokkel(ordre.nokkel, inn.nokkel) || av) ? await lesBestilling(container, ordre.id) : null
    if (!bestilling) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
    }
    const ordrene = container.resolve(Modules.ORDER)
    const { metadata } = await ordrene.retrieveOrder(bestilling.id, { select: ["id", "metadata"] })
    await ordrene.updateOrders([
      {
        id: bestilling.id,
        metadata: {
          ...(metadata ?? {}),
          droppvarsel: inn.pa,
          ...(inn.pa ? { droppvarsel_versjon: DROPPVARSEL_VERSJON } : {}),
        },
      },
    ])
    return new StepResponse({ id: bestilling.id, pa: inn.pa }, { id: bestilling.id, metadata: metadata ?? null })
  },
  async (forrige, { container }) => {
    if (forrige) {
      await container.resolve(Modules.ORDER).updateOrders([{ id: forrige.id, metadata: forrige.metadata }])
    }
  }
)

export const settDroppvarselWorkflow = createWorkflow("sett-droppvarsel", function (inn: VarselInn) {
  return new WorkflowResponse(settDroppvarselStep(inn))
})

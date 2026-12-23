import { MedusaError, Modules } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { ENDRES_I } from "../../lib/droppendring"
import { harSluttsalg } from "../../lib/fase"
import { KODEFORM, lesRabattkodegrunnlag, renKode } from "../../lib/rabattkode"
import { feil, norsk } from "../../lib/tekster"
import { valider } from "../../lib/valider"
import { DROPP_MODULE } from "../../modules/dropp"
import { RABATTKODE_HVEM } from "../../modules/dropp/models/felles"
import type DroppService from "../../modules/dropp/service"
import { kampanjeFor } from "./opprett-dropp"

// BONDEN LAGER OG STOPPER RABATTKODEN for sluttsalget (src/lib/rabattkode.ts har reglene for når den virker).
//
//   Lage:   bare i et dropp som har et sluttsalg (Lukker for pakking etter bestillingsfristen), og som ikke er pakket
//           eller sendt. Høyst én kode som ikke er stoppet. Koden blir en kampanje i Medusa med samme kode, bygget
//           som rabattrinnenes, med de samme sortene som mål (de som er med i mengderabatten). Hun kan lage den når
//           som helst. Den virker først når fristen er ute.
//   Stoppe: koden slutter å virke med en gang. Kampanjen settes til inaktiv, og raden står igjen med stoppet_at, så
//           ordrene som brukte koden, finner den. Brett som har koden, mister den neste gang de regnes ut, og
//           stoppes i den siste kontrollen før kjøp.

export const rabattkodeSkjema = z.object({
  kode: z
    .string()
    .transform(renKode)
    .refine((kode) => KODEFORM.test(kode), norsk("feil.rabattkode.form")),
  prosent: z
    .number()
    .refine((prosent) => Number.isInteger(prosent) && prosent >= 5 && prosent <= 70, norsk("feil.rabattkode.prosent")),
  hvem: z.enum(RABATTKODE_HVEM),
})

type LagInn = { handle: string; bonde_id: string; kode: unknown; prosent: unknown; hvem: unknown }

const planleggRabattkodeStep = createStep("planlegg-rabattkode", async (inn: LagInn, { container }) => {
  const ny = valider(rabattkodeSkjema, inn)
  const g = await lesRabattkodegrunnlag(container, inn.handle, inn.bonde_id)
  if (!(ENDRES_I as readonly string[]).includes(g.status)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.droppendring.status")
  }
  if (!harSluttsalg(g)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.rabattkode.utenSluttsalg")
  }
  if (g.rabattkode) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.rabattkode.harEn", { kode: g.rabattkode.kode })
  }
  if (!g.i_rabatt.length) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.rabattkode.ingenSorter")
  }
  // Koden er unik i hele butikken, også mot Medusas egne kampanjer, og også når den er stoppet.
  const droppene: DroppService = container.resolve(DROPP_MODULE)
  const [rader, kampanjer] = await Promise.all([
    droppene.listRabattkodes({ kode: ny.kode }, { select: ["id"], withDeleted: true }),
    container.resolve(Modules.PROMOTION).listPromotions({ code: ny.kode }, { select: ["id"] }),
  ])
  if (rader.length || kampanjer.length) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.rabattkode.opptatt", { kode: ny.kode })
  }
  return new StepResponse({ ...ny, dropp_id: g.id, produkter: g.i_rabatt })
})

type Plan = { kode: string; prosent: number; hvem: (typeof RABATTKODE_HVEM)[number]; dropp_id: string; produkter: string[] }

const opprettRabattkodeStep = createStep(
  "opprett-rabattkode",
  async (plan: Plan, { container }) => {
    const kampanjene = container.resolve(Modules.PROMOTION)
    const [kampanje] = await kampanjene.createPromotions([
      kampanjeFor({ prosent: plan.prosent, kampanjekode: plan.kode }, plan.produkter),
    ])
    try {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      const rad = await droppene.createRabattkodes({
        kode: plan.kode,
        prosent: plan.prosent,
        hvem: plan.hvem,
        dropp_id: plan.dropp_id,
      })
      return new StepResponse({ kode: rad.kode }, { kampanje_id: kampanje.id, rad_id: rad.id })
    } catch (feilen) {
      await kampanjene.deletePromotions([kampanje.id])
      throw feilen
    }
  },
  async (laget, { container }) => {
    if (laget) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.deleteRabattkodes([laget.rad_id])
      await container.resolve(Modules.PROMOTION).deletePromotions([laget.kampanje_id])
    }
  }
)

export const lagRabattkodeWorkflow = createWorkflow("lag-rabattkode", function (inn: LagInn) {
  return new WorkflowResponse(opprettRabattkodeStep(planleggRabattkodeStep(inn)))
})

type StoppInn = { handle: string; bonde_id: string }

const stoppRabattkodeStep = createStep(
  "stopp-rabattkode",
  async (inn: StoppInn, { container }) => {
    const g = await lesRabattkodegrunnlag(container, inn.handle, inn.bonde_id)
    if (!g.rabattkode) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.rabattkode.ingenAStoppe")
    }
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const kampanjene = container.resolve(Modules.PROMOTION)
    const funnet = await kampanjene.listPromotions({ code: g.rabattkode.kode }, { select: ["id", "status"] })
    await droppene.updateRabattkodes({ id: g.rabattkode.id, stoppet_at: new Date() })
    if (funnet.length) {
      await kampanjene.updatePromotions(funnet.map((k) => ({ id: k.id, status: "inactive" as const })))
    }
    return new StepResponse(
      { kode: g.rabattkode.kode },
      { id: g.rabattkode.id, kampanjer: funnet.map((k) => ({ id: k.id, status: k.status })) }
    )
  },
  async (forrige, { container }) => {
    if (forrige) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.updateRabattkodes({ id: forrige.id, stoppet_at: null })
      if (forrige.kampanjer.length) {
        await container.resolve(Modules.PROMOTION).updatePromotions(forrige.kampanjer)
      }
    }
  }
)

export const stoppRabattkodeWorkflow = createWorkflow("stopp-rabattkode", function (inn: StoppInn) {
  return new WorkflowResponse(stoppRabattkodeStep(inn))
})

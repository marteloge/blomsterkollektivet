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
import { slektsnavnI } from "../../lib/plantebibliotek"
import { norsk } from "../../lib/tekster"
import { valider } from "../../lib/valider"
import { PLANTEBIBLIOTEK_MODULE } from "../../modules/plantebibliotek"
import { BRUK, KULDE, LEVETIDER, LYS } from "../../modules/plantebibliotek/models/felles"
import type PlantebibliotekService from "../../modules/plantebibliotek/service"
import { OVERSETTBARE } from "./oversettelse"
import { cm, dager, fraTil, maaned, valgfri } from "./skjema"

// ADMINISTRATOR RETTER EN ART som er godkjent: navnene, fakta, omtalen og dyrkerådet. Teksten her er den norske.
// Oversettelsene rettes for seg (oversettelse.ts).
// Nøkkelen (handle) står fast: søknader og utkast peker på arten med den. Arten blir i slekten sin, så det
// latinske navnet må fortsatt begynne med slektens navn. Ellers ville arten stått på feil slektsside.
// Blomstringen kan gå over nyttår (november til februar), så fra og til kontrolleres ikke mot hverandre.
// Kulde og vaseliv settes bare her. Bonden foreslår dem ikke (sortforslag.ts), for de skal være kontrollert.

export const artrettingSkjema = z
  .object({
    latinsk_navn: z.string().trim().min(3).max(80),
    navn: valgfri(OVERSETTBARE.planteart.navn),
    andre_navn: z.array(z.string().trim().min(1).max(60)).max(20),
    familie: valgfri(60),
    levetid: z.enum(LEVETIDER),
    bruk: z.array(z.enum(BRUK)),
    lys: z.array(z.enum(LYS)),
    hoyde_cm_min: cm.nullable(),
    hoyde_cm_max: cm.nullable(),
    planteavstand_cm: cm.nullable(),
    blomstring_fra: maaned.nullable(),
    blomstring_til: maaned.nullable(),
    herdighet: valgfri(10),
    kulde: z.enum(KULDE).nullable(),
    vaseliv_dager_min: dager.nullable(),
    vaseliv_dager_max: dager.nullable(),
    omtale: valgfri(OVERSETTBARE.planteart.omtale),
    dyrkerad: valgfri(OVERSETTBARE.planteart.dyrkerad),
  })
  .refine(fraTil("hoyde_cm_min", "hoyde_cm_max"), norsk("skjema.hoydeMinMax"))
  .refine(fraTil("vaseliv_dager_min", "vaseliv_dager_max"), norsk("skjema.vaselivMinMax"))

type Retting = z.infer<typeof artrettingSkjema> & { id: string }

const rettArtStep = createStep(
  "rett-art",
  async ({ id, ...inn }: Retting, { container }) => {
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const retting = valider(artrettingSkjema, inn)
    const art = await bibliotek.retrievePlanteart(id, { relations: ["slekt", "sorter"] }).catch(() => null)
    if (!art) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke arten")
    }
    // En art som venter, rettes når forslaget behandles. Ellers kunne godkjenningen skrevet over rettingen.
    if (art.status !== "godkjent") {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Bare godkjente arter kan rettes her")
    }
    if (slektsnavnI(retting.latinsk_navn) !== art.slekt.latinsk_navn) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Det latinske navnet må begynne med slekten ${art.slekt.latinsk_navn}`
      )
    }
    const forrige = {
      id,
      latinsk_navn: art.latinsk_navn,
      navn: art.navn,
      andre_navn: art.andre_navn,
      familie: art.familie,
      levetid: art.levetid,
      bruk: art.bruk,
      lys: art.lys,
      hoyde_cm_min: art.hoyde_cm_min,
      hoyde_cm_max: art.hoyde_cm_max,
      planteavstand_cm: art.planteavstand_cm,
      blomstring_fra: art.blomstring_fra,
      blomstring_til: art.blomstring_til,
      herdighet: art.herdighet,
      kulde: art.kulde,
      vaseliv_dager_min: art.vaseliv_dager_min,
      vaseliv_dager_max: art.vaseliv_dager_max,
      omtale: art.omtale,
      dyrkerad: art.dyrkerad,
    }
    await bibliotek.updatePlantearts({ id, ...retting })
    // Søket har artens navn, levetid og bruk i dokumentet for hver sort, så sortene må indekseres på nytt.
    return new StepResponse(
      art.sorter.map((sort) => sort.id),
      forrige
    )
  },
  async (forrige, { container }) => {
    if (forrige) {
      const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
      await bibliotek.updatePlantearts(forrige)
    }
  }
)

export const rettArtWorkflow = createWorkflow("rett-art", function (inn: Retting) {
  const sort_ids = rettArtStep(inn)
  when({ sort_ids }, ({ sort_ids }) => sort_ids.length > 0).then(() => {
    emitEventStep({
      eventName: "plantesort.updated",
      data: transform({ sort_ids }, ({ sort_ids }) => sort_ids.map((id) => ({ id }))),
    })
  })
  return new WorkflowResponse(transform({ inn }, ({ inn }) => inn.id))
})

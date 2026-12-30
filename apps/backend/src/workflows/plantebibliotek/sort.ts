import { MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { norsk } from "../../lib/tekster"
import { valider } from "../../lib/valider"
import { PLANTEBIBLIOTEK_MODULE } from "../../modules/plantebibliotek"
import type PlantebibliotekService from "../../modules/plantebibliotek/service"
import { OVERSETTBARE } from "./oversettelse"
import { cm, fargefelt, fargesatt, fraTil, valgfri } from "./skjema"

// ADMINISTRATOR RETTER EN SORT som er godkjent: navnene, serien, fargen, målene, egenskapene og omtalen.
// Fargen og omtalen her er de norske, oversettelsene rettes for seg. Adressen (handle) står fast: den står i lenker,
// QR-koder, søknader og utkast. Bildene rettes ikke her.

// Nyansene setter fargegruppene (fargesatt i skjema.ts). En sort må ha minst én farge.
export const sortrettingSkjema = fargesatt(
  z
    .object({
      navn: z.string().trim().min(1).max(80),
      fullt_navn: z.string().trim().min(2).max(80),
      andre_navn: z.array(z.string().trim().min(1).max(60)).max(20),
      // Serien må høre til samme art. Null tar sorten ut av serien.
      serie_id: z.string().min(1).nullable(),
      farge: valgfri(OVERSETTBARE.plantesort.farge),
      ...fargefelt,
      blomst_cm_min: cm.nullable(),
      blomst_cm_max: cm.nullable(),
      hoyde_cm_min: cm.nullable(),
      hoyde_cm_max: cm.nullable(),
      egenskaper: z.array(z.string().trim().min(1).max(40)).max(12),
      omtale: valgfri(OVERSETTBARE.plantesort.omtale),
    })
    // Medusa gjør bare et rent objektskjema strengt av seg selv. Med fargesatt rundt må det sies her, så et
    // feilskrevet felt fortsatt gir 400 og ikke bare blir borte.
    .strict()
    .refine(fraTil("blomst_cm_min", "blomst_cm_max"), norsk("skjema.blomstMinMax"))
    .refine(fraTil("hoyde_cm_min", "hoyde_cm_max"), norsk("skjema.hoydeMinMax")),
  true
)

type Retting = z.infer<typeof sortrettingSkjema> & { id: string }

const rettSortStep = createStep(
  "rett-sort",
  async ({ id, ...inn }: Retting, { container }) => {
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const retting = valider(sortrettingSkjema, inn)
    const sort = await bibliotek.retrievePlantesort(id, { relations: ["art", "art.serier", "serie"] }).catch(() => null)
    if (!sort) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke sorten")
    }
    // En sort som venter, rettes når forslaget behandles. Ellers kunne godkjenningen skrevet over rettingen.
    if (sort.status !== "godkjent") {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Bare godkjente sorter kan rettes her")
    }
    if (retting.serie_id && !sort.art.serier.some((serie) => serie.id === retting.serie_id)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Serien hører ikke til samme art som sorten")
    }
    const forrige = {
      id,
      navn: sort.navn,
      fullt_navn: sort.fullt_navn,
      andre_navn: sort.andre_navn,
      serie_id: sort.serie?.id ?? null,
      farge: sort.farge,
      fargegrupper: sort.fargegrupper,
      nyanser: sort.nyanser,
      blomst_cm_min: sort.blomst_cm_min,
      blomst_cm_max: sort.blomst_cm_max,
      hoyde_cm_min: sort.hoyde_cm_min,
      hoyde_cm_max: sort.hoyde_cm_max,
      egenskaper: sort.egenskaper,
      omtale: sort.omtale,
    }
    await bibliotek.updatePlantesorts({ id, ...retting })
    return new StepResponse(id, forrige)
  },
  async (forrige, { container }) => {
    if (forrige) {
      const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
      await bibliotek.updatePlantesorts(forrige)
    }
  }
)

export const rettSortWorkflow = createWorkflow("rett-sort", function (inn: Retting) {
  const id = rettSortStep(inn)
  // Navnene, fargene og egenskapene står i søket.
  emitEventStep({
    eventName: "plantesort.updated",
    data: transform({ id }, ({ id }) => [{ id }]),
  })
  return new WorkflowResponse(id)
})

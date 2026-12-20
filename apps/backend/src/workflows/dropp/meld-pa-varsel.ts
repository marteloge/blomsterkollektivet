import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { valider } from "../../lib/valider"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"

export const varselSkjema = z.object({
  epost: z.string().trim().toLowerCase().pipe(z.email()),
  hvem: z.enum(["jobb", "hobby"]),
  // Tom streng betyr at ønsket ikke ble sendt.
  onske: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((tekst) => tekst || undefined),
  felle: z.string().max(200).optional(),
})

export type VarselInn = z.input<typeof varselSkjema>

// Samlet lengde på ønskene til én adresse. Det som ikke får plass, kuttes, så ingen kan fylle opp raden.
const MAKS_ONSKE = 4000

type Angre = { slett: string } | { id: string; hvem: "jobb" | "hobby" | null; onske: string | null } | null

// Tar vare på en som vil ha beskjed når noe åpner. Samme adresse lagres bare én gang, men får nytt valg og flere ønsker.
// Er fella utfylt, er det en robot. Da lagres ingenting, og svaret er det samme, så roboten merker ingen forskjell.
const meldPaVarselStep = createStep(
  "meld-pa-varsel",
  async (inn: VarselInn, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const { epost, hvem, onske, felle } = valider(varselSkjema, inn)
    if (felle?.trim()) {
      return new StepResponse<{ ny: boolean }, Angre>({ ny: false }, null)
    }
    const [finnes] = await droppene.listVarsels({ epost })
    if (finnes) {
      const samlet = onske ? (finnes.onske ? `${finnes.onske}\n${onske}` : onske).slice(0, MAKS_ONSKE) : finnes.onske
      await droppene.updateVarsels({ id: finnes.id, hvem, onske: samlet })
      return new StepResponse<{ ny: boolean }, Angre>(
        { ny: false },
        { id: finnes.id, hvem: finnes.hvem, onske: finnes.onske }
      )
    }
    const varsel = await droppene.createVarsels({ epost, hvem, onske: onske ?? null })
    return new StepResponse<{ ny: boolean }, Angre>({ ny: true }, { slett: varsel.id })
  },
  async (angre, { container }) => {
    if (!angre) {
      return
    }
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    if ("slett" in angre) {
      await droppene.deleteVarsels(angre.slett)
    } else {
      await droppene.updateVarsels(angre)
    }
  }
)

export const meldPaVarselWorkflow = createWorkflow("meld-pa-varsel", function (inn: VarselInn) {
  return new WorkflowResponse(meldPaVarselStep(inn))
})

// Administrator tar en adresse av listen. Finnes den ikke, gir oppslaget 404.
const slettVarselStep = createStep(
  "slett-varsel",
  async (id: string, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const varsel = await droppene.retrieveVarsel(id, { select: ["id", "epost", "hvem", "onske"] })
    await droppene.deleteVarsels(id)
    return new StepResponse({ id, deleted: true as const }, varsel)
  },
  async (varsel, { container }) => {
    if (varsel) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.createVarsels(varsel)
    }
  }
)

export const slettVarselWorkflow = createWorkflow("slett-varsel", function (id: string) {
  return new WorkflowResponse(slettVarselStep(id))
})

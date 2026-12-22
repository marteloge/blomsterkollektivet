import { z } from "@medusajs/framework/zod"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { createRemoteLinkStep, emitEventStep } from "@medusajs/medusa/core-flows"
import { RESERVERTE_BONDEADRESSER } from "../../lib/handle"
import { feil, norsk } from "../../lib/tekster"
import { valider } from "../../lib/valider"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { kundeUtenBondeStep } from "./medlemmer"
import { instagramnavn } from "./oppdater-bonde"

const handle = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, norsk("skjema.handle"))
  .refine((tekst) => !RESERVERTE_BONDEADRESSER.includes(tekst), { message: norsk("skjema.reservertAdresse") })

// Det en som søker om å bli bonde, fyller ut selv. Adressen lages av merkenavnet (tilHandle i src/lib/handle.ts).
export const soknadSkjema = z.object({
  merke: z.string().trim().min(2, norsk("skjema.bondesoknad.merke")).max(60),
  navn: z.string().trim().min(1, norsk("skjema.bondesoknad.navn")).max(60),
  sted: z.string().trim().min(1, norsk("skjema.bondesoknad.sted")).max(60),
  omtale: z.string().trim().max(600).optional(),
  // «@navn», bare navnet eller adressen til profilen. Lagres som navnet, slik profilen gjør det.
  instagram: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((tekst, ctx) => {
      if (!tekst) {
        return undefined
      }
      const navn = instagramnavn(tekst)
      if (!navn) {
        ctx.addIssue({ code: "custom", message: norsk("skjema.bondesoknad.instagram") })
        return z.NEVER
      }
      return navn
    }),
})

export const bondeSkjema = soknadSkjema.extend({
  handle,
  bilde: z.string().optional(),
  bilde_fokus: z.string().optional(),
  bilde_zoom: z.number().positive().optional(),
})

// Med en kunde blir kontoen hennes koblet til bonden, så hun får bondens sider når hun er godkjent.
export type BondeInn = z.input<typeof bondeSkjema> & { kunde_id?: string }

const opprettBondeStep = createStep(
  "opprett-bonde",
  async (inn: BondeInn, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const felter = valider(bondeSkjema, inn)
    // Adressen endres aldri, og to bønder kan ikke ha den samme.
    if ((await bonder.listBondes({ handle: felter.handle }, { take: 1 })).length) {
      throw feil(MedusaError.Types.DUPLICATE_ERROR, "feil.navnetOpptatt", { handle: felter.handle })
    }
    const bonde = await bonder.createBondes(felter)
    return new StepResponse(bonde, bonde.id)
  },
  async (id, { container }) => {
    if (id) {
      const bonder: BondeService = container.resolve(BONDE_MODULE)
      await bonder.deleteBondes(id)
    }
  }
)

// Legger inn en bonde som en søknad. Hun kan ikke ha dropp før hun er godkjent (behandle-bonde.ts).
export const opprettBondeWorkflow = createWorkflow("opprett-bonde", function (inn: BondeInn) {
  const bonde = opprettBondeStep(inn)

  when({ inn }, ({ inn }) => !!inn.kunde_id).then(() => {
    const kunde_id = kundeUtenBondeStep(transform({ inn }, ({ inn }) => ({ kunde_id: inn.kunde_id! })))
    createRemoteLinkStep(
      transform({ bonde, kunde_id }, ({ bonde, kunde_id }) => [
        { [BONDE_MODULE]: { bonde_id: bonde.id }, [Modules.CUSTOMER]: { customer_id: kunde_id } },
      ])
    )
    // Bare en ekte søknad varsler administrator. Bønder som legges inn av skript, har ingen kunde.
    emitEventStep({ eventName: "bonde.soknad_sendt", data: transform({ bonde }, ({ bonde }) => ({ id: bonde.id })) })
  })

  return new WorkflowResponse(bonde)
})

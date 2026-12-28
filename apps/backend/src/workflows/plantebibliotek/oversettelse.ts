import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { ITranslationModuleService, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  createTranslationsWorkflow,
  deleteTranslationsWorkflow,
  updateTranslationsWorkflow,
} from "@medusajs/medusa/core-flows"
import { valider } from "../../lib/valider"

// OVERSETTELSER I PLANTEBIBLIOTEKET. Norsk er grunnspråket: teksten som står på slekten, arten, serien og sorten,
// er den norske, og den rettes i arbeidsflytene for hver av dem. Her lagres teksten på ett av de andre språkene,
// i Medusas oversettelsesmodul. Butikken får den når den ber om språket (x-medusa-locale), og står det ingenting,
// vises den norske teksten.
//
// Medusa-admin har en egen side for oversettelser (Innstillinger > Oversettelser) som også virker for våre
// modeller. Den åpner på norsk, som er grunnspråket i butikken: en «oversettelse» til norsk der ville erstattet
// den norske teksten i butikken uten at det synes i plantebiblioteket. Derfor retter administrator språkene ved
// siden av den norske teksten på siden Plantebibliotek, og en oversettelse til norsk stoppes (api/middlewares.ts).

// Feltene som kan oversettes, med høyeste antall tegn. Samme grenser som for den norske teksten. Feltene er
// merket translatable() i modellene. Navnet på en serie og en sort er et handelsnavn og står likt på alle språk.
// Medusa leverer bare felt som står i oversettelsesinnstillingene (translation_settings). Et felt som merkes
// translatable() etter at innstillingene ble laget, kommer ikke med av seg selv (se scripts/oversettbar-farge.ts).
export const OVERSETTBARE = {
  planteslekt: { navn: 60, omtale: 3000 },
  planteart: { navn: 80, omtale: 3000, dyrkerad: 5000 },
  planteserie: { omtale: 1000 },
  plantesort: { farge: 60, omtale: 1000 },
} as const

type Modell = keyof typeof OVERSETTBARE

// Språkene som oversettes til. Norsk (nb-NO) er grunnspråket og står ikke her.
export const OVERSETTELSESSPRAK = ["sv-SE", "da-DK", "en-GB"] as const

export const GRUNNSPRAK = "nb-NO"

export const oversettelseSkjema = z
  .object({
    reference: z.enum(Object.keys(OVERSETTBARE) as [Modell, ...Modell[]]),
    reference_id: z.string().min(1),
    locale_code: z.enum(OVERSETTELSESSPRAK),
    // Tom tekst tar bort oversettelsen av feltet, så butikken viser den norske.
    tekster: z.record(
      z.string(),
      z
        .string()
        .trim()
        .nullable()
        .transform((tekst) => tekst || null)
    ),
  })
  .superRefine((inn, ctx) => {
    const felter: Record<string, number> = OVERSETTBARE[inn.reference]
    for (const [felt, tekst] of Object.entries(inn.tekster)) {
      const maks = felter[felt]
      if (maks === undefined) {
        ctx.addIssue({ code: "custom", path: ["tekster", felt], message: "Feltet kan ikke oversettes" })
      } else if (tekst && tekst.length > maks) {
        ctx.addIssue({ code: "custom", path: ["tekster", felt], message: `Teksten kan være høyst ${maks} tegn` })
      }
    }
  })

type Oversettelse = z.infer<typeof oversettelseSkjema>

// Mellomvare foran Medusas POST /admin/translations/batch, som siden Innstillinger > Oversettelser bruker. Den siden
// åpner på norsk, og en oversettelse til norsk ville erstattet grunnteksten i butikken. Gjelder alle modeller,
// også produktene: den norske teksten rettes der den står.
export function stoppOversettelseTilGrunnspraket(req: MedusaRequest, _res: MedusaResponse, next: MedusaNextFunction) {
  const body = (req.body ?? {}) as { create?: { locale_code?: unknown }[]; update?: { locale_code?: unknown }[] }
  const til = [...(body.create ?? []), ...(body.update ?? [])].map((rad) => String(rad?.locale_code ?? ""))
  if (til.some((kode) => kode.toLowerCase() === GRUNNSPRAK.toLowerCase())) {
    return next(
      new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Norsk er grunnspråket og oversettes ikke. Rett den norske teksten der den står, for plantebiblioteket på siden Plantebibliotek."
      )
    )
  }
  next()
}

const NAVN: Record<Modell, string> = {
  planteslekt: "slekten",
  planteart: "arten",
  planteserie: "serien",
  plantesort: "sorten",
}

type Plan = {
  reference: Modell
  reference_id: string
  locale_code: string
  eksisterende: string | null
  tekster: Record<string, string>
}

const planleggOversettelseStep = createStep("planlegg-oversettelse", async (inn: Oversettelse, { container }) => {
  const { reference, reference_id, locale_code, tekster } = valider(oversettelseSkjema, inn)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: reference, fields: ["id"], filters: { id: reference_id } })
  if (!data.length) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Fant ikke ${NAVN[reference]}`)
  }
  const oversettelser: ITranslationModuleService = container.resolve(Modules.TRANSLATION)
  const [eksisterende] = await oversettelser.listTranslations({ reference_id, locale_code }, { take: 1 })
  // Bare feltene som har tekst, lagres. Oversettelsen erstattes i sin helhet, så skjemaet sender alle feltene.
  const utfylt = Object.fromEntries(
    Object.entries(tekster).flatMap(([felt, tekst]) => (tekst ? [[felt, tekst]] : []))
  )
  const plan: Plan = { reference, reference_id, locale_code, eksisterende: eksisterende?.id ?? null, tekster: utfylt }
  return new StepResponse(plan)
})

export const lagreOversettelseWorkflow = createWorkflow("lagre-oversettelse", function (inn: Oversettelse) {
  const plan = planleggOversettelseStep(inn)
  const harTekst = transform({ plan }, ({ plan }) => Object.keys(plan.tekster).length > 0)

  when("ny-oversettelse", { plan, harTekst }, ({ plan, harTekst }) => !plan.eksisterende && harTekst).then(() => {
    createTranslationsWorkflow.runAsStep({
      input: transform({ plan }, ({ plan }) => ({
        translations: [
          {
            reference: plan.reference,
            reference_id: plan.reference_id,
            locale_code: plan.locale_code,
            translations: plan.tekster,
          },
        ],
      })),
    })
  })

  when("endret-oversettelse", { plan, harTekst }, ({ plan, harTekst }) => !!plan.eksisterende && harTekst).then(
    () => {
      updateTranslationsWorkflow.runAsStep({
        input: transform({ plan }, ({ plan }) => ({
          translations: [{ id: plan.eksisterende as string, translations: plan.tekster }],
        })),
      })
    }
  )

  // Alle feltene er tømt: oversettelsen tas bort, og butikken viser den norske teksten.
  when("tom-oversettelse", { plan, harTekst }, ({ plan, harTekst }) => !!plan.eksisterende && !harTekst).then(
    () => {
      deleteTranslationsWorkflow.runAsStep({
        input: transform({ plan }, ({ plan }) => ({ ids: [plan.eksisterende as string] })),
      })
    }
  )

  return new WorkflowResponse(transform({ inn }, ({ inn }) => inn.reference_id))
})

// Oversettelsene til en liste med id-er: { id: { "sv-SE": { omtale: "…" } } }. Administrator ser dem ved siden
// av den norske teksten.
export type Oversettelser = Record<string, Partial<Record<(typeof OVERSETTELSESSPRAK)[number], Record<string, string>>>>

export async function lesOversettelser(container: MedusaContainer, ids: string[]): Promise<Oversettelser> {
  if (!ids.length) {
    return {}
  }
  const oversettelser: ITranslationModuleService = container.resolve(Modules.TRANSLATION)
  const rader = await oversettelser.listTranslations(
    { reference_id: ids, locale_code: [...OVERSETTELSESSPRAK] },
    { take: null }
  )
  const svar: Oversettelser = {}
  for (const rad of rader) {
    const sprak = rad.locale_code as (typeof OVERSETTELSESSPRAK)[number]
    svar[rad.reference_id] = { ...svar[rad.reference_id], [sprak]: rad.translations as Record<string, string> }
  }
  return svar
}

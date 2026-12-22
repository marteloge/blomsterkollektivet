import { z } from "@medusajs/framework/zod"
import { ASPEKTER, FRAMKOMST, GJELDER, MELDEGRUNNER, SYN } from "../../modules/vurdering/models/felles"
import { BILDER_PER_KORT } from "../../lib/vurdering"

// SKJEMAENE for vurderingene, brukt av src/api/middlewares.ts og beskrivelsen av API-et for bøndene.

const tekst = (maks: number) =>
  z
    .string()
    .trim()
    .max(maks)
    .optional()
    .transform((t) => t || null)

// POST /store/vurdering/:lenke. Ett kort per ting hun vurderer. Kort hun hopper over, er ikke med.
export const vurderingSkjema = z.object({
  fornavn: z.string().trim().min(1).max(40),
  sted: z.string().trim().max(60).default(""),
  kort: z
    .array(
      z.object({
        gjelder_type: z.enum(GJELDER),
        gjelder_id: z.string().min(1).max(100),
        stjerner: z.number().int().min(1).max(5),
        syn: z.enum(SYN),
        aspekter: z.array(z.enum(ASPEKTER)).max(ASPEKTER.length).default([]),
        tekst_offentlig: tekst(1000),
        tekst_privat: tekst(1000),
        bilder: z.array(z.string().max(1000)).max(BILDER_PER_KORT).default([]),
      })
    )
    .max(40),
  framkomst: z
    .array(z.object({ sort_id: z.string().min(1).max(100), svar: z.enum(FRAMKOMST), tekst: tekst(300) }))
    .max(60)
    .default([]),
})
export type Vurderingsskjema = z.infer<typeof vurderingSkjema>

// Svar fra bonden. offentlig: under omtalen på siden. Ellers på e-post til kunden, gjennom oss.
export const svarSkjema = z.object({
  tekst: z.string().trim().min(1).max(600),
  offentlig: z.boolean().default(true),
})

export const meldSkjema = z.object({
  grunn: z.enum(MELDEGRUNNER),
  tekst: tekst(600),
})

// Medusa admin: Marte fjerner en meldt omtale (grunnen må stå) eller lar den stå.
export const behandleSkjema = z
  .object({ handling: z.enum(["fjern", "behold"]), grunn: tekst(1000) })
  .refine((b) => b.handling === "behold" || !!b.grunn, { path: ["grunn"], message: "Skriv grunnen" })

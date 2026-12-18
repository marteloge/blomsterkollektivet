import { z } from "@medusajs/framework/zod"
import { DROPPSTATUSER } from "../../modules/dropp/models/felles"

const handle = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Bare små bokstaver, tall og bindestrek")

// En sort pekes ut med arten og sorten i plantebiblioteket: «scabiosa-atropurpurea» og «banana-scoop».
const sortref = { art: handle, sort: handle }
export const sortnokkel = (ref: { art: string; sort: string }) => `${ref.art}/${ref.sort}`

const unike = (verdier: string[]) => new Set(verdier).size === verdier.length

export const droppSkjema = z
  .object({
    bonde: handle,
    handle,
    navn: z.string().min(1),
    ingress: z.string().min(1),
    toppbilde: z
      .object({
        url: z.string().min(1),
        fokus: z.string().optional(),
        speilet: z.boolean().default(false),
        // Må oppgis, som for bildene i plantebiblioteket.
        ki_generert: z.boolean(),
      })
      .optional(),
    status: z.enum(DROPPSTATUSER).default("planlagt"),
    apner_at: z.coerce.date().optional(),
    frist_at: z.coerce.date().optional(),
    sendes: z.string().min(1),
    enhet: z.number().int().positive().default(1),
    // Kroner, med merverdiavgift.
    frakt: z.number().nonnegative(),
    tagger: z.array(z.string().min(1)).default([]),
    levering: z.array(z.string().min(1)).default([]),
    rabattrinn: z
      .array(z.object({ fra: z.number().int().positive(), prosent: z.number().positive().max(100) }))
      .default([]),
    varer: z
      .array(
        z.object({
          ...sortref,
          // Kroner per plugg, med merverdiavgift.
          pris: z.number().positive(),
          // Hvor mange plugger bonden har å selge.
          antall: z.number().int().nonnegative(),
          med_i_rabatt: z.boolean().default(true),
        })
      )
      .min(1),
    pakker: z
      .array(
        z.object({
          handle,
          navn: z.string().min(1),
          tekst: z.string().optional(),
          // Kroner per pakke, med merverdiavgift.
          pris: z.number().positive(),
          innhold: z.array(z.object({ ...sortref, antall: z.number().int().positive() })).min(1),
        })
      )
      .default([]),
  })
  .refine((d) => unike(d.varer.map(sortnokkel)), "Samme sort står to ganger i droppet")
  .refine((d) => unike(d.pakker.map((p) => p.handle)), "To pakker har samme adresse")
  .refine((d) => unike(d.rabattrinn.map((r) => String(r.fra))), "To rabattrinn starter på samme antall")
  .refine((d) => d.pakker.every((p) => unike(p.innhold.map(sortnokkel))), "Samme sort står to ganger i en pakke")
  .refine((d) => {
    const iDroppet = new Set(d.varer.map(sortnokkel))
    return d.pakker.every((p) => p.innhold.every((linje) => iDroppet.has(sortnokkel(linje))))
  }, "En pakke inneholder en sort som ikke er med i droppet")

export type DroppInn = z.input<typeof droppSkjema>
export type NyttDropp = z.output<typeof droppSkjema>

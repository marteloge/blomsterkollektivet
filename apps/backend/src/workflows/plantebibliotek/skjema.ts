import { z } from "@medusajs/framework/zod"
import { norsk } from "../../lib/tekster"
import {
  BILDEROLLER,
  BRUK,
  FARGEGRUPPER,
  LEVETIDER,
  LYS,
  RETTIGHETER,
  STATUSER,
} from "../../modules/plantebibliotek/models/felles"

// Det som kan legges inn i plantebiblioteket: en art med seriene, sortene og bildene sine.
// Skjemaet er grensen inn: verdiene i listene (bruk, lys, fargegrupper) er vanlige tekstlister i databasen,
// så det er her de holdes til de faste verdiene.

// Adresser er små bokstaver, tall og bindestrek. De trykkes i QR-koder, så de må tåle å stå i en lenke.
export const handle = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, norsk("skjema.handle"))
export const cm = z.number().int().positive().max(1000)
export const maaned = z.number().int().min(1).max(12)
// Dager en snittblomst står i vase.
export const dager = z.number().int().positive().max(60)
export const fraTil = (fra: string, til: string) => (v: Record<string, unknown>) =>
  v[fra] == null || v[til] == null || (v[fra] as number) <= (v[til] as number)

// Et tekstfelt som kan stå tomt. Tom tekst betyr «ikke oppgitt».
export const valgfri = (maks: number) =>
  z
    .string()
    .trim()
    .max(maks)
    .nullable()
    .transform((tekst) => tekst || null)

// Rettigheten og KI-merkingen må oppgis for hvert bilde, de har ingen standardverdi her (Marte 2026-12-18).
// Et bilde med tillatelse må si hvor tillatelsen står, og alt som er klarert, må ha et navn å kreditere.
export const bildeSkjema = z
  .object({
    url: z.string().min(1),
    rolle: z.enum(BILDEROLLER),
    alt: z.string().optional(),
    kreditering: z.string().min(1).optional(),
    kilde: z.string().min(1).optional(),
    rettighet: z.enum(RETTIGHETER),
    ki_generert: z.boolean(),
  })
  .refine((b) => b.rettighet !== "tillatelse" || !!b.kilde, "Et bilde med tillatelse må ha kilde")
  .refine((b) => b.rettighet === "uavklart" || !!b.kreditering, "Et klarert bilde må ha kreditering")

export const sortSkjema = z
  .object({
    handle,
    navn: z.string().min(1),
    fullt_navn: z.string().min(1),
    // Adressen til serien sorten hører til. Serien må stå i samme art.
    serie: handle.optional(),
    andre_navn: z.array(z.string()).default([]),
    farge: z.string().optional(),
    fargegrupper: z.array(z.enum(FARGEGRUPPER)).default([]),
    blomst_cm_min: cm.optional(),
    blomst_cm_max: cm.optional(),
    hoyde_cm_min: cm.optional(),
    hoyde_cm_max: cm.optional(),
    egenskaper: z.array(z.string()).default([]),
    omtale: z.string().optional(),
    status: z.enum(STATUSER).default("foreslatt"),
    bilder: z.array(bildeSkjema).default([]),
  })
  .refine(fraTil("blomst_cm_min", "blomst_cm_max"), norsk("skjema.blomstMinMax"))
  .refine(fraTil("hoyde_cm_min", "hoyde_cm_max"), norsk("skjema.hoydeMinMax"))
  // Portrettet er det frilagte blomsterhodet som vises på pluggbrettet når man handler. Uten det kan ikke sorten
  // vises der, så en sort kan ikke godkjennes før den har ett (Marte 2026-12-18).
  .refine(
    (s) => s.status !== "godkjent" || s.bilder.some((bilde) => bilde.rolle === "portrett"),
    "En godkjent sort må ha et portrett, det frilagte blomsterhodet"
  )

export const serieSkjema = z.object({
  handle,
  navn: z.string().min(1),
  omtale: z.string().optional(),
  foredler: z.string().optional(),
})

// Slekten arten hører til. Finnes den fra før (samme latinske navn), brukes den som den er.
export const slektSkjema = z.object({
  handle,
  navn: z.string().min(1),
  latinsk_navn: z.string().min(1),
  andre_navn: z.array(z.string()).default([]),
  omtale: z.string().optional(),
})

export const artSkjema = z
  .object({
    handle,
    latinsk_navn: z.string().min(1),
    navn: z.string().optional(),
    andre_navn: z.array(z.string()).default([]),
    slekt: slektSkjema,
    familie: z.string().optional(),
    levetid: z.enum(LEVETIDER),
    bruk: z.array(z.enum(BRUK)).default([]),
    lys: z.array(z.enum(LYS)).default([]),
    hoyde_cm_min: cm.optional(),
    hoyde_cm_max: cm.optional(),
    planteavstand_cm: cm.optional(),
    blomstring_fra: maaned.optional(),
    blomstring_til: maaned.optional(),
    herdighet: z.string().optional(),
    omtale: z.string().optional(),
    dyrkerad: z.string().optional(),
    status: z.enum(STATUSER).default("foreslatt"),
    serier: z.array(serieSkjema).default([]),
    sorter: z.array(sortSkjema).default([]),
    bilder: z.array(bildeSkjema).default([]),
  })
  .refine(fraTil("hoyde_cm_min", "hoyde_cm_max"), norsk("skjema.hoydeMinMax"))
  .refine(
    (a) => a.sorter.every((s) => !s.serie || a.serier.some((serie) => serie.handle === s.serie)),
    "En sort viser til en serie som ikke står i arten"
  )
  .refine((a) => new Set(a.sorter.map((s) => s.handle)).size === a.sorter.length, "To sorter har samme adresse")

export type ArtInn = z.input<typeof artSkjema>
export type Art = z.output<typeof artSkjema>

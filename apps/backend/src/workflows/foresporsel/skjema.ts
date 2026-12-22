import { z } from "@medusajs/framework/zod"
import { norsk } from "../../lib/tekster"
import {
  ANLEDNINGER,
  AVSTANDER,
  BONDEANLEDNINGER,
  BUDSJETTER,
  FARGEVALG,
  LEVERINGSMATER,
  MAKS_BONDER,
  POSTVALG,
  PRODUKTER,
  SPROYTING,
} from "../../modules/foresporsel/models/felles"

// SKJEMAENE for forespørslene. Rutene kontrollerer dem i src/api/middlewares.ts. Valgene står i
// src/modules/foresporsel/models/felles.ts.

const handle = z.string().trim().min(1).max(200)
const dato = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, norsk("skjema.foresporsel.dato"))
  .nullish()
  .transform((verdi) => verdi || null)
const valgfriTekst = (maks: number) =>
  z
    .string()
    .trim()
    .max(maks)
    .nullish()
    .transform((verdi) => verdi || null)
const unike = <T extends z.ZodType>(element: T, maks: number) =>
  z
    .array(element)
    .max(maks)
    .default([])
    .transform((liste) => [...new Set(liste)])

// SVARENE FRA TRINN 1 og filteret. Samme form i oppslaget på bøndene og i forespørselen som sendes.
const svarFelt = {
  anledning: z.enum(ANLEDNINGER, norsk("skjema.foresporsel.anledning")),
  dato,
  fleksibel: z.boolean().default(false),
  sted: z.string(norsk("skjema.foresporsel.sted")).trim().min(1, norsk("skjema.foresporsel.sted")).max(100),
  levering: unike(z.enum(LEVERINGSMATER), LEVERINGSMATER.length),
  avstand: z
    .number()
    .refine((tall) => (AVSTANDER as readonly number[]).includes(tall))
    .default(50),
  produkter: unike(z.enum(PRODUKTER), PRODUKTER.length),
  farger: unike(z.enum(FARGEVALG), FARGEVALG.length),
  // Slektene i plantebiblioteket, med adressen deres («skabiosa»), eller «overrask».
  blomster: unike(handle, 40),
  usproytet: z.boolean().default(false),
}

// GET /store/foresporsel/kandidater. Listene kommer som komma-separert tekst, tallene og ja/nei som tekst.
// Uten anledning og sted er det ingen forespørsel ennå, bare bøndene og valgene (trinn 1 og /bonde).
const liste = (verdi: unknown) =>
  typeof verdi === "string" ? verdi.split(",").map((del) => del.trim()).filter(Boolean) : verdi
const sant = (verdi: unknown) => (typeof verdi === "string" ? verdi === "1" || verdi === "true" : verdi)
export const kandidatSkjema = z.object({
  anledning: z.preprocess((v) => v || undefined, svarFelt.anledning.optional()),
  sted: z.string().trim().max(100).optional(),
  levering: z.preprocess(liste, svarFelt.levering),
  avstand: z.preprocess((v) => (v === undefined || v === "" ? undefined : Number(v)), svarFelt.avstand),
  produkter: z.preprocess(liste, svarFelt.produkter),
  farger: z.preprocess(liste, svarFelt.farger),
  blomster: z.preprocess(liste, svarFelt.blomster),
  usproytet: z.preprocess(sant, svarFelt.usproytet),
})
export type Kandidatsok = z.output<typeof kandidatSkjema>

// POST /store/foresporsler: svarene, bøndene hun har valgt, og hvem hun er.
export const foresporselSkjema = z.object({
  ...svarFelt,
  budsjett: z.enum(BUDSJETTER).nullish().transform((verdi) => verdi ?? null),
  tekst: valgfriTekst(3000),
  bonder: z
    .array(handle)
    .min(1, norsk("skjema.foresporsel.ingenBonder"))
    .max(MAKS_BONDER, norsk("skjema.foresporsel.forMangeBonder"))
    .transform((liste) => [...new Set(liste)]),
  navn: z.string(norsk("skjema.foresporsel.navn")).trim().min(1, norsk("skjema.foresporsel.navn")).max(100),
  epost: z
    .string(norsk("skjema.foresporsel.epost"))
    .trim()
    .toLowerCase()
    .pipe(z.email(norsk("skjema.foresporsel.epost"))),
  telefon: valgfriTekst(40),
  nyhetsbrev: z.boolean().default(false),
  // Fella mot roboter. Et menneske ser ikke feltet og lar det være tomt.
  felle: z.string().max(200).optional(),
})
export type ForesporselInn = z.output<typeof foresporselSkjema>

// POST /store/bonde/foresporsler/:id. «sendt» kan ikke settes tilbake: den er lest i det hun åpner den.
export const mottakerstatusSkjema = z.object({
  status: z.enum(["lest", "svart", "avslatt"], norsk("skjema.foresporsel.status")),
})

// POST /store/bonde/oppdrag: det bonden tar av oppdrag, til forespørslene. Svartiden står under «Ta kontakt» på
// siden hennes (bondeside.kontakt.svartid), og fargene kommer fra sortene på siden.
export const oppdragSkjema = z.object({
  foresporsler: z.boolean(),
  anledninger: unike(z.enum(BONDEANLEDNINGER), BONDEANLEDNINGER.length),
  produkter: unike(z.enum(PRODUKTER), PRODUKTER.length),
  henting: z.boolean(),
  // Hvor langt hun kjører ut, i km. 0 er at hun ikke leverer.
  leveringsradius_km: z.number().int().min(0).max(1000),
  sender_med_posten: z.enum(POSTVALG),
  sproyter: z.enum(SPROYTING).nullable(),
})
export type Oppdrag = z.output<typeof oppdragSkjema>

import { z } from "@medusajs/framework/zod"
import { norsk, type Nokkel } from "../../lib/tekster"

// SKJEMAENE i kassen (POST /store/brett/:id/kasse og /fullfor). Formen er den samme som i
// apps/storefront/src/lib/bk/kasse.ts. Meldingene kommer fra src/lib/tekster og oversettes når feilen sendes.

const melding = (nokkel: Nokkel) => ({ message: norsk(nokkel) })
const tekst = (maks: number, nokkel: Nokkel) =>
  z
    .string()
    .trim()
    .refine((t) => t.length > 0 && t.length <= maks, melding(nokkel))

// Adressen er bare med når pakken sendes. Ved henting er adressen på bestillingen hentestedets, og feltene kan stå
// tomme (src/workflows/kasse/forbered-kasse.ts). Tom tekst blir null.
const valgfri = (maks: number, nokkel: Nokkel) =>
  z
    .string()
    .trim()
    .refine((t) => t.length <= maks, melding(nokkel))
    .nullish()
    .transform((t) => t || null)

const leveringFelt = z.object({
  // Innlogget brukes e-posten på kontoen, og feltet kan stå tomt.
  epost: z
    .string()
    .trim()
    .toLowerCase()
    .refine((a) => !a || (a.length <= 200 && z.email().safeParse(a).success), melding("skjema.kasse.epost"))
    .optional(),
  fornavn: tekst(100, "skjema.kasse.fornavn"),
  etternavn: tekst(100, "skjema.kasse.etternavn"),
  // «sending» (som før, standard) eller «henting» med hentestedet kunden valgte (src/lib/hentested.ts). Om stedet
  // finnes og er slått på i droppet, kontrollerer arbeidsflyten, og kassen igjen før kjøpet.
  levering: z.enum(["sending", "henting"]).optional(),
  hentested_id: z.string().trim().max(200).nullish().transform((t) => t || null),
  adresse: valgfri(200, "skjema.kasse.adresse"),
  postnummer: valgfri(4, "skjema.kasse.postnummer"),
  poststed: valgfri(100, "skjema.kasse.poststed"),
  // Valgfritt. Sifre, mellomrom og plusstegn foran, som «+47 912 34 567». Tomt blir null. Arbeidsflyten leser
  // skjemaet på nytt etter mellomvaren, så null må også godtas.
  telefon: z
    .string()
    .trim()
    .refine((t) => !t || /^\+?[0-9 ]{8,20}$/.test(t), melding("skjema.kasse.telefon"))
    .nullish()
    .transform((t) => t || null),
  // Melding til bonden, som «Ring før dere kommer». Bonden ser den på bestillingen og pakkelisten.
  melding: z
    .string()
    .trim()
    .refine((t) => t.length <= 500, melding("skjema.kasse.melding"))
    .nullish()
    .transform((t) => t || null),
  // Kunden har sagt ja til e-post om at det er kommet mer i droppet, og om at det snart stenger (docs/kasse.md).
  // Uten et ja sendes ingen av dem.
  varsel: z.boolean().optional(),
})

export const leveringSkjema = leveringFelt.superRefine((l, ctx) => {
  const krev = (sti: "adresse" | "postnummer" | "poststed" | "hentested_id", nokkel: Nokkel) =>
    ctx.addIssue({ code: "custom", path: [sti], message: norsk(nokkel) })
  if (l.levering === "henting") {
    if (!l.hentested_id) {
      krev("hentested_id", "skjema.kasse.hentested")
    }
    return
  }
  if (!l.adresse) {
    krev("adresse", "skjema.kasse.adresse")
  }
  if (!l.postnummer || !/^\d{4}$/.test(l.postnummer)) {
    krev("postnummer", "skjema.kasse.postnummer")
  }
  if (!l.poststed) {
    krev("poststed", "skjema.kasse.poststed")
  }
})
export type Levering = z.output<typeof leveringSkjema>

// POST /store/bestilling/:id/varsel: kunden slår e-posten om droppet av eller på (src/workflows/ordre/kjopervarsel.ts).
export const droppvarselSkjema = z.object({
  nokkel: z.string().max(200).optional(),
  pa: z.boolean(),
})

// POST /store/bestilling/:id/tillegg: kunden vil legge til på bestillingen sin (src/workflows/kasse/tillegg.ts).
export const tilleggSkjema = z.object({
  // Nøkkelen fra lenken i e-posten. Den innloggede kontoen som eier bestillingen, trenger den ikke.
  nokkel: z.string().max(200).optional(),
  // Brettet kunden alt har i droppet. Det som ligger på det, blir med.
  brett_id: z.string().max(200).optional(),
})

export const fullforSkjema = z.object({
  // Kunden har krysset av for kjøpsvilkårene i kassen.
  vilkar: z.literal(true, melding("skjema.kasse.vilkar")),
})

// POST /store/brett/:id/betaling: kunden trykker «Bestill og betal» (src/workflows/betaling/start-betaling.ts).
export const betalingSkjema = fullforSkjema.extend({
  // Summen kunden så på knappen, i øre. Stemmer den ikke med Medusas sum nå, lages ingen betaling (409).
  belop_ore: z.number().int().min(0),
})

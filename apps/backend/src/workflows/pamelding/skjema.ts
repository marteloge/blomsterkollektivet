import { z } from "@medusajs/framework/zod"
import { norsk, type Nokkel } from "../../lib/tekster"
import { DATO } from "../bondeside/skjema"

// SKJEMAET for påmelding (POST /store/bonder/:handle/hendelser/:id/pamelding). Formen er den samme som i
// apps/storefront/src/lib/bk/pamelding.ts. Meldingene kommer fra src/lib/tekster og oversettes når feilen sendes.

const melding = (nokkel: Nokkel) => ({ message: norsk(nokkel) })
const tekst = (maks: number) =>
  z
    .string()
    .trim()
    .refine((t) => t.length <= maks, melding("skjema.side.forLang"))
const valgfri = (maks: number) =>
  tekst(maks)
    .nullish()
    .transform((t) => t || null)

export const MAKS_ANTALL = 20

export const pameldingSkjema = z.object({
  // Gangen hun melder seg på. For en hendelse som gjentas, er det én av gangene.
  dato: z.string().regex(DATO, norsk("skjema.side.dato")),
  navn: tekst(100).refine((t) => t.length > 0, melding("skjema.profil.navn")),
  epost: z
    .string()
    .trim()
    .toLowerCase()
    .refine((adresse) => adresse.length <= 200 && z.email().safeParse(adresse).success, melding("skjema.profil.epost")),
  antall: z
    .number()
    .refine((n) => Number.isInteger(n) && n >= 1 && n <= MAKS_ANTALL, melding("skjema.pamelding.antall")),
  telefon: valgfri(30),
  melding: valgfri(1000),
  // Felle for roboter (honningkrukke). Mennesker ser ikke feltet og lar det stå tomt.
  felle: z.string().max(200).optional(),
})
export type Pameldingsskjema = z.output<typeof pameldingSkjema>

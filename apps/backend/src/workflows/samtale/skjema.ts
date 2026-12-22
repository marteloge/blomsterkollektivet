import { z } from "@medusajs/framework/zod"
import { norsk } from "../../lib/tekster"
import { MAKS_TEGN } from "../../modules/samtale/models/felles"

// SKJEMAENE for innboksen. Rutene kontrollerer dem i src/api/middlewares.ts. Lengden kontrolleres med refine, så
// meldingen kommer fra src/lib/tekster og blir oversatt (som i src/workflows/bondeside/skjema.ts).

// POST …/meldinger. Linjeskiftene står som hun skrev dem. Bare mellomrom foran og bak tas bort.
export const meldingSkjema = z.object({
  tekst: z
    .string(norsk("skjema.samtale.tekst"))
    .trim()
    .refine((t) => t.length > 0, { message: norsk("skjema.samtale.tekst") })
    .refine((t) => t.length <= MAKS_TEGN, { message: norsk("skjema.samtale.forLang") }),
})
export type Meldingsinn = z.output<typeof meldingSkjema>

// POST …/meld. Grunnen må stå.
export const meldSkjema = z.object({
  grunn: z
    .string(norsk("skjema.samtale.grunn"))
    .trim()
    .refine((t) => t.length > 0 && t.length <= 1000, { message: norsk("skjema.samtale.grunn") }),
})
export type Meldinn = z.output<typeof meldSkjema>

// POST /store/bestilling/:id/samtale. Nøkkelen fra kvitteringslenken. Uten den må kunden være kontoen som bestilte.
export const kvitteringSkjema = z.object({ nokkel: z.string().max(200).optional() })
export type Kvitteringinn = z.output<typeof kvitteringSkjema>

// POST /admin/samtaler/:id/lukk og /avvis-melding: ingen innhold.

import { z } from "@medusajs/framework/zod"
import { norsk } from "../../lib/tekster"

// Punktet bonden drar nålen til (POST /store/bonde/punkt). Innenfor Norden, så et feiltrykk ikke havner i havet.
// Hvor langt fra postnummerområdet, kontrolleres i flyttBondepunktWorkflow.
export const punktSkjema = z.object({
  lat: z.number().min(54, norsk("skjema.kart.punkt")).max(72, norsk("skjema.kart.punkt")),
  lon: z.number().min(4, norsk("skjema.kart.punkt")).max(32, norsk("skjema.kart.punkt")),
})

export type PunktInn = z.infer<typeof punktSkjema>

import { MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"

// Kontrollerer data mot et skjema og gir tilbake de ferdige verdiene, med standardverdier satt.
// Feilene samles i én melding, med stien til feltet: «sorter.0.bilder.0: Et bilde med tillatelse må ha kilde».
export function valider<Skjema extends z.ZodType>(skjema: Skjema, inn: unknown): z.output<Skjema> {
  const svar = skjema.safeParse(inn)
  if (!svar.success) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      // Regler som gjelder helheten, har ingen sti.
      svar.error.issues.map((i) => (i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message)).join("; ")
    )
  }
  return svar.data
}

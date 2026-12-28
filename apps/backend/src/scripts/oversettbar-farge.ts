import type { ExecArgs, ITranslationModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

// Legger «farge» til blant de oversettbare feltene for plantesort i Medusas oversettelsesinnstillinger
// (translation_settings). Medusa leverer bare oversettelser av feltene som står der. Når Medusa starter, lager den
// innstillinger for modeller som ikke har noen, men et felt som merkes translatable() senere, legges ikke til
// modeller som har innstillinger fra før. Derfor dette skriptet.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/oversettbar-farge.ts
// Trygg å kjøre flere ganger: står fargen der, endres ingenting. Om oversettelsene er slått på (is_active),
// røres ikke, men skriptet sier hvordan det står.

const MODELL = "plantesort"
const FELT = "farge"

export default async function oversettbarFarge({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const oversettelser: ITranslationModuleService = container.resolve(Modules.TRANSLATION)

  const [innstilling] = await oversettelser.listTranslationSettings({ entity_type: MODELL })
  if (!innstilling) {
    logger.warn(
      `${MODELL} har ingen oversettelsesinnstilling. Medusa lager den med alle oversettbare felt, også ${FELT}, ` +
        "når den starter. Ingenting er endret."
    )
    return
  }

  const felter = innstilling.fields
  if (felter.includes(FELT)) {
    logger.info(`${MODELL} har alt ${FELT} blant feltene: ${felter.join(", ")}. Ingenting er endret.`)
  } else {
    await oversettelser.updateTranslationSettings({ id: innstilling.id, fields: [...felter, FELT] })
    logger.info(`La ${FELT} til blant feltene for ${MODELL}: ${[...felter, FELT].join(", ")}.`)
  }
  logger.info(
    innstilling.is_active
      ? `Oversettelsene for ${MODELL} er slått på.`
      : `Oversettelsene for ${MODELL} er slått av, så butikken viser ingen av dem. De slås på i Medusa-admin ` +
          "(Innstillinger > Oversettelser, innstillingene for hvilke felt som oversettes)."
  )
}

import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { stripeErPa } from "../lib/stripe"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { utbetalWorkflow } from "../workflows/betaling/utbetal"

// UTBETALING HVER MORGEN for alle bønder med konto hos Stripe (src/workflows/betaling/utbetal.ts): det som er sendt
// og nå er tilgjengelig hos Stripe, og det som er 85 dager gammelt. Én bonde om gangen, og en som feiler, stopper
// ikke de andre.
export default async function utbetalAlle(container: MedusaContainer) {
  if (!stripeErPa()) {
    return
  }
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const medKonto = await bonder.listBondes({ stripe_konto: { $ne: null } }, { select: ["id", "handle"] })
  for (const bonde of medKonto) {
    const { result, errors } = await utbetalWorkflow(container).run({ input: { bonde_id: bonde.id }, throwOnError: false })
    if (errors.length) {
      logger.error(`Utbetalingen til ${bonde.handle} gikk ikke: ${errors[0].error?.message}`)
    } else if (result.utbetaling) {
      logger.info(`Utbetalt ${result.utbetaling.belop} kr til ${bonde.handle} (${result.utbetaling.id})`)
    }
  }
}

export const config = {
  name: "utbetal-alle",
  schedule: "23 6 * * *",
}

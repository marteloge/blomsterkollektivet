import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { utbetalWorkflow } from "../workflows/betaling/utbetal"
import { ORDRE_SENDT } from "../workflows/ordre/ordre"

// Når en bestilling er merket sendt (src/workflows/ordre/ordre.ts), er pengene for den frigitt: bonden som eier
// droppet, får utbetalt det som er klart (src/workflows/betaling/utbetal.ts). Er pengene ikke tilgjengelige hos
// Stripe ennå, tar den daglige jobben dem senere (src/jobs/utbetal-alle.ts).
export default async function utbetalSendt({ event: { data }, container }: SubscriberArgs<{ order_id: string }>) {
  const { data: ordrer } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "order",
    fields: ["id", "dropp.bonde.id"],
    filters: { id: data.order_id },
  })
  const bonde_id = ordrer[0]?.dropp?.bonde?.id
  if (!bonde_id) {
    return
  }
  const { errors } = await utbetalWorkflow(container).run({ input: { bonde_id }, throwOnError: false })
  if (errors.length) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .error(`Utbetalingen til ${bonde_id} etter sendt ordre gikk ikke: ${errors[0].error?.message}`)
  }
}

export const config: SubscriberConfig = { event: ORDRE_SENDT }

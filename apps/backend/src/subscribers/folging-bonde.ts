import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { avsluttFolgingerWorkflow } from "../workflows/folging/mal"

// Administrator avviser en bonde (src/workflows/bonde/behandle-bonde.ts sender bonde.behandlet): følgingene av henne
// avsluttes (src/workflows/folging/mal.ts). Settes hun tilbake til søknad, blir de stående, men gir ingen e-post før
// hun har dropp, og hun kan ikke følges på nytt før hun er godkjent.
export default async function avsluttVedAvvisning({ event, container }: SubscriberArgs<{ id: string }>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "bonde", fields: ["id", "status"], filters: { id: event.data.id } })
  if (data[0] && data[0].status !== "avvist") {
    return
  }
  try {
    await avsluttFolgingerWorkflow(container).run({ input: { mal_type: "bonde", mal_id: event.data.id } })
  } catch (e) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .warn(`Fikk ikke avsluttet følgingene av en avvist bonde: ${e instanceof Error ? e.message : String(e)}`)
  }
}

export const config: SubscriberConfig = { event: "bonde.behandlet" }

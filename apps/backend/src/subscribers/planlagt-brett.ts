import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { sendPlanlagteBrettWorkflow } from "../workflows/brett/planlagt-brett"

// Droppet har åpnet (bonden åpnet det, eller jobben src/jobs/apne-dropp.ts gjorde det på apner_at). De som har lagret
// et brett i droppet, får e-posten med brettet med en gang. Det lytteren ikke får sendt, tar jobben neste gang.
export default async function sendPlanlagteBrett({ event, container }: SubscriberArgs<{ id: string }>) {
  try {
    await sendPlanlagteBrettWorkflow(container).run({ input: { dropp_id: event.data.id } })
  } catch (e) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .warn(`Fikk ikke sendt de planlagte brettene for ${event.data.id}: ${e instanceof Error ? e.message : String(e)}`)
  }
}

export const config: SubscriberConfig = { event: "dropp.apnet" }

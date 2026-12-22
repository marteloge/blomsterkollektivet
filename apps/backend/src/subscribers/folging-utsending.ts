import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { lagUtsendingWorkflow, type Utsendingsinn } from "../workflows/folging/utsending"

// Hendelsene som blir e-post til dem som følger (docs/folg-og-varsler.md). Lytteren lager bare utsendingen og
// mottakerne. Jobben src/jobs/send-varsler.ts sender, så et dropp med tusenvis av følgere ikke stopper noe annet.
// Feiler lytteren, finner nattjobben (src/jobs/finn-manglende-utsendinger.ts) det som mangler.
const TYPE: Record<string, Utsendingsinn["type"]> = {
  "dropp.apnet": "dropp_apnet",
  "dropp.frist_snart": "frist_snart",
  "hendelse.lagt_ut": "ny_hendelse",
}

export default async function lagUtsending({ event, container }: SubscriberArgs<{ id: string }>) {
  try {
    await lagUtsendingWorkflow(container).run({ input: { type: TYPE[event.name], kilde_id: event.data.id } })
  } catch (e) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .warn(`Fikk ikke laget utsendingen for ${event.name}: ${e instanceof Error ? e.message : String(e)}`)
  }
}

export const config: SubscriberConfig = { event: Object.keys(TYPE) }

import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { sendStengerSnart } from "../lib/epost/ordre"
import { lesKjopereSomKanLeggeTil } from "../lib/kjopervarsel"

// Droppet stenger om tre dager (src/jobs/frist-kjopere.ts). De som har bestilt, får e-post om at de kan legge til
// på bestillingen sin fram til da, uten ny frakt (src/workflows/ordre/kjopervarsel.ts). De som bare følger droppet,
// får sin egen e-post (dropp.frist_snart).
export default async function fristKjopere({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  for (const o of await lesKjopereSomKanLeggeTil(container, data.id)) {
    await sendStengerSnart(container, o)
  }
}

export const config: SubscriberConfig = { event: "dropp.frist_kjopere" }

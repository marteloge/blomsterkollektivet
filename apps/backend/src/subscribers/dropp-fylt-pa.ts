import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { sendMerLagtTil } from "../lib/epost/ordre"
import { lesKjopereSomKanLeggeTil } from "../lib/kjopervarsel"

// Bonden har lagt til en sort i et åpent dropp, eller fylt på en som var utsolgt (src/workflows/dropp/endre-dropp.ts).
// De som har bestilt og kan legge til på bestillingen sin uten ny frakt, får e-post om det på sitt språk
// (src/workflows/ordre/kjopervarsel.ts).
export default async function droppFyltPa({ event: { data }, container }: SubscriberArgs<{ dropp_id: string; sorter: string[] }>) {
  if (!data.sorter?.length) {
    return
  }
  for (const o of await lesKjopereSomKanLeggeTil(container, data.dropp_id)) {
    await sendMerLagtTil(container, o, data.sorter)
  }
}

export const config: SubscriberConfig = { event: "dropp.fylt_pa" }

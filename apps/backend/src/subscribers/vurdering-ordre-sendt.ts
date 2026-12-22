import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { lagVurderingsinvitasjonerWorkflow } from "../workflows/vurdering/lag-invitasjoner"

// Når en ordre i et dropp er sendt (hendelsen fra kassen, etter Medusas createOrderShipmentWorkflow): spørsmålene om
// pakken og om blomstringen settes opp med tidspunktet de skal sendes. Bare betalte ordre får dem
// (src/workflows/vurdering/lag-invitasjoner.ts).
export default async function vurderingOrdreSendt({ event: { data }, container }: SubscriberArgs<{ order_id: string }>) {
  await lagVurderingsinvitasjonerWorkflow(container).run({ input: { order_id: data.order_id } })
}

export const config: SubscriberConfig = { event: "ordre.sendt" }

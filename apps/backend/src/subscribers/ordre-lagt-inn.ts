import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { sendKvittering, sendNyOrdreTilBonden } from "../lib/epost/ordre"
import { knyttOrdreTilDropp } from "../lib/kasse"
import { lesOrdre } from "../lib/kassevisning"

// Når et brett er kjøpt: kvitteringen til kunden og beskjed til bonden. Ordre som ikke kommer fra et brett, får
// ingen av delene. Hendelsen sendes én gang per ordre, også når kunden trykker to ganger.
// Er brettet fullført utenom kassen (Medusas vanlige rute, eller en betaling som fullfører selv), er ordren ikke
// lenket til droppet ennå. Det gjøres først.
export default async function ordreLagtInn({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  if (!(await knyttOrdreTilDropp(container, data.id))) {
    return
  }
  const ordre = await lesOrdre(container, data.id)
  if (!ordre) {
    return
  }
  await sendKvittering(container, ordre)
  await sendNyOrdreTilBonden(container, ordre)
}

export const config: SubscriberConfig = { event: "order.placed" }

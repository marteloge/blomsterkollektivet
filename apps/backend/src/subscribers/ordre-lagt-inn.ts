import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { sendKvittering, sendNyOrdreTilBonden, sendTilleggKvittering, sendTilleggTilBonden } from "../lib/epost/ordre"
import { knyttOrdreTilDropp } from "../lib/kasse"
import { lesBestilling, lesOrdre } from "../lib/kassevisning"

// Når et brett er kjøpt: kvitteringen til kunden og beskjed til bonden. Ordre som ikke kommer fra et brett, får
// ingen av delene. Hendelsen sendes én gang per ordre, også når kunden trykker to ganger.
// Er brettet fullført utenom kassen (Medusas vanlige rute, eller en betaling som fullfører selv), er ordren ikke
// lenket til droppet ennå. Det gjøres først.
// Er ordren et tillegg til en bestilling kunden alt har i droppet (src/lib/tillegg.ts), sier e-postene det, og viser
// både det som er lagt til, og hele bestillingen.
export default async function ordreLagtInn({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  if (!(await knyttOrdreTilDropp(container, data.id))) {
    return
  }
  const ordre = await lesOrdre(container, data.id)
  if (!ordre) {
    return
  }
  const hele = ordre.tillegg_til ? await lesBestilling(container, ordre.id) : null
  if (hele) {
    await sendTilleggKvittering(container, ordre, hele)
    await sendTilleggTilBonden(container, ordre, hele)
    return
  }
  await sendKvittering(container, ordre)
  await sendNyOrdreTilBonden(container, ordre)
}

export const config: SubscriberConfig = { event: "order.placed" }

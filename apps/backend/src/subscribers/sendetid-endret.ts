import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { sendNySendetid } from "../lib/epost/ordre"
import { lesOrdre } from "../lib/kassevisning"
import { lesDroppordre } from "../lib/ordre"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// Bonden har endret når droppet sendes (src/workflows/dropp/endre-dropp.ts). Kundene som har bestilt og ennå ikke
// har fått pakken, får e-post om den nye sendetiden på sitt språk. Bestillinger som er sendt eller refundert, får ingen.
export default async function sendetidEndret({
  event: { data },
  container,
}: SubscriberArgs<{ dropp_id: string; sendes: string | null }>) {
  if (!data.sendes) {
    return
  }
  const { data: droppene } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "dropp",
    fields: ["handle", "bonde.id"],
    filters: { id: data.dropp_id },
  })
  const dropp = droppene[0]
  if (!dropp?.bonde) {
    return
  }
  const { ordre } = await lesDroppordre(container, dropp.bonde.id, dropp.handle)
  for (const o of ordre.filter((o) => o.status === "betalt" || o.status === "pakket")) {
    const full = await lesOrdre(container, o.id)
    if (full) {
      await sendNySendetid(container, full, data.sendes)
    }
  }
}

export const config: SubscriberConfig = { event: "dropp.sendetid_endret" }

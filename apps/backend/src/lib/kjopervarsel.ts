import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { lesBestilling, type Ordre } from "./kassevisning"
import { lesDroppordre } from "./ordre"

// De som kan få e-post om at de kan legge til på bestillingen sin i droppet (src/workflows/ordre/kjopervarsel.ts):
// bestillingen er betalt og ikke pakket, droppet er åpent, og kunden har ikke sagt nei. Én per e-postadresse.
export async function lesKjopereSomKanLeggeTil(container: MedusaContainer, dropp_id: string): Promise<Ordre[]> {
  const { data: droppene } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "dropp",
    fields: ["handle", "bonde.id"],
    filters: { id: dropp_id },
  })
  const dropp = droppene[0]
  if (!dropp?.bonde) {
    return []
  }
  const { ordre } = await lesDroppordre(container, dropp.bonde.id, dropp.handle)
  const sett = new Set<string>()
  const ut: Ordre[] = []
  for (const o of ordre.filter((o) => o.status === "betalt")) {
    const full = await lesBestilling(container, o.id)
    const epost = full?.epost?.trim().toLowerCase()
    if (full && epost && full.kan_legge_til && !full.uten_droppvarsel && !sett.has(epost)) {
      sett.add(epost)
      ut.push(full)
    }
  }
  return ut
}

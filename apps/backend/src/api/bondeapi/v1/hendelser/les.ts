import type { MedusaContainer } from "@medusajs/framework/types"
import { lesHendelser } from "../../../../lib/bonde"
import { lesVentende } from "../../../../lib/bondeapi"

// Hendelsene til bonden, også de som er passert, med om e-posten til følgerne venter på at hun bekrefter.
export async function lesApiHendelser(container: MedusaContainer, bonde_id: string) {
  const [hendelser, ventende] = await Promise.all([
    lesHendelser(container, bonde_id, true),
    lesVentende(container, bonde_id),
  ])
  const venter = new Set(ventende.map((v) => v.hendelse_id))
  return hendelser.map((h) => ({ ...h, venter_bekreftelse: venter.has(h.id) }))
}

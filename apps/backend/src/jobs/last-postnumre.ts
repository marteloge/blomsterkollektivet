import type { MedusaContainer } from "@medusajs/framework/types"
import { lastPostnumreWorkflow } from "../workflows/kart/last-postnumre"

// Postnumrene til kartet over bøndene lastes på nytt hver måned, natt til den andre (docs/kart.md).
export default async function lastPostnumre(container: MedusaContainer) {
  await lastPostnumreWorkflow(container).run()
}

export const config = {
  name: "last-postnumre",
  schedule: "0 4 2 * *",
}

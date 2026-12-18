import { completeCartWorkflow } from "@medusajs/medusa/core-flows"
import { kontrollerForKjop } from "../../lib/brett"

// Siste kontroll før en handlekurv blir en ordre: droppet er åpent, sortene er i hele enheter,
// og rabatten stemmer med antall plugger. Se kontrollerBrett i src/lib/brett.ts.
completeCartWorkflow.hooks.validate(async ({ cart }, { container }) => {
  await kontrollerForKjop(container, cart.id)
})

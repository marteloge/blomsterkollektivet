import { completeCartWorkflow } from "@medusajs/medusa/core-flows"
import { kontrollerKasse } from "../../lib/kasse"

// Siste kontroll før en handlekurv blir en ordre, mens Medusa har låst den: droppet er åpent, sortene er i hele
// enheter, rabatten stemmer med antall plugger, det er nok plugger igjen, frakten er droppets egen, og betalingen er
// ikke Medusas manuelle uten at BETALING_MANUELL=1 er satt. Se kontrollerKasse i src/lib/kasse.ts.
completeCartWorkflow.hooks.validate(async ({ cart }, { container }) => {
  await kontrollerKasse(container, cart.id)
})

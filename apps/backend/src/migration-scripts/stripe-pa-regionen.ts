import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows"
import { REGION } from "../lib/butikk"
import { STRIPE_BETALING } from "../lib/stripe"

// Legger kortbetalingen med Stripe (pp_bk-stripe_kort) på regionen, ved siden av betalingene regionen alt har.
// Medusas manuelle betaling blir stående for lokal prøving (docs/kasse.md).
//
// Kjøres av «medusa db:migrate» én gang. Er Stripe av (ingen STRIPE_API_KEY, se medusa-config.ts), finnes ikke
// leverandøren, og skriptet gjør ingenting. Slås Stripe på senere, kjøres det på nytt for hånd:
//   pnpm exec medusa exec ./src/migration-scripts/stripe-pa-regionen.ts
// Det tåler å kjøres flere ganger: har regionen leverandøren, skjer ingenting.
export default async function stripePaRegionen({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const [leverandor] = await container
    .resolve(Modules.PAYMENT)
    .listPaymentProviders({ id: STRIPE_BETALING, is_enabled: true }, { take: 1 })
  if (!leverandor) {
    logger.info("Stripe er av, så kortbetalingen er ikke lagt på regionen.")
    return
  }
  const { data: regioner } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "region",
    fields: ["id", "name", "payment_providers.id"],
    filters: { name: REGION },
  })
  for (const region of regioner) {
    const har = (region.payment_providers ?? []).flatMap((p) => (p?.id ? [p.id] : []))
    if (har.includes(STRIPE_BETALING)) {
      continue
    }
    await updateRegionsWorkflow(container).run({
      input: { selector: { id: region.id }, update: { payment_providers: [...har, STRIPE_BETALING] } },
    })
    logger.info(`Kortbetalingen med Stripe er lagt på regionen ${region.name}.`)
  }
}

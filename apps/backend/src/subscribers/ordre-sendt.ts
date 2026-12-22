import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { sendPakkenErSendt } from "../lib/epost/ordre"
import { lesOrdre } from "../lib/kassevisning"

// Bonden har merket en bestilling som sendt (src/workflows/ordre/ordre.ts): kunden får e-posten «Pakken er sendt»
// på språket hun bestilte på, med sporingsnummeret.
export default async function ordreSendt({
  event: { data },
  container,
}: SubscriberArgs<{ order_id: string; sporingsnummer: string | null }>) {
  const ordre = await lesOrdre(container, data.order_id)
  if (ordre) {
    await sendPakkenErSendt(container, ordre, data.sporingsnummer)
  }
}

export const config: SubscriberConfig = { event: "ordre.sendt" }

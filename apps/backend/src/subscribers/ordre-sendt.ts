import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { sendKanHentes, sendPakkenErSendt } from "../lib/epost/ordre"
import { lesBestilling } from "../lib/kassevisning"

// Bonden har merket en bestilling som sendt (src/workflows/ordre/ordre.ts): kunden får e-posten «Pakken er sendt»
// på språket hun bestilte på, med sporingsnummeret. Tilleggene til bestillingen ligger i samme pakke og er med.
// Hentes bestillingen, er den klar til henting, og hun får «Pluggene dine kan hentes» med stedet i stedet.
export default async function ordreSendt({
  event: { data },
  container,
}: SubscriberArgs<{ order_id: string; sporingsnummer: string | null }>) {
  const ordre = await lesBestilling(container, data.order_id)
  if (!ordre) {
    return
  }
  if (ordre.henting) {
    await sendKanHentes(container, ordre)
  } else {
    await sendPakkenErSendt(container, ordre, data.sporingsnummer)
  }
}

export const config: SubscriberConfig = { event: "ordre.sendt" }

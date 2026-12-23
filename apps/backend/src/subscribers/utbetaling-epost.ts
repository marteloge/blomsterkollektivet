import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { sendKontoKlar, sendUtbetalingFeilet, sendUtbetalingPaVei } from "../lib/epost/utbetaling"
import { STRIPE_KONTO_KLAR } from "../workflows/betaling/konto"
import { UTBETALING_FEILET, UTBETALING_LAGET } from "../workflows/betaling/utbetal"

// E-postene til bonden om utbetalingen og Stripe-kontoen (src/lib/epost/utbetaling.ts).
type Data =
  | { bonde_id: string; utbetaling_id: string; belop: number; ordre: number[] }
  | { bonde_id: string; utbetaling_id: string; ordre: number[] }
  | { bonde_id: string }

export default async function utbetalingEpost({ event, container }: SubscriberArgs<Data>) {
  const d = event.data
  if (event.name === UTBETALING_LAGET && "belop" in d) {
    await sendUtbetalingPaVei(container, d)
  } else if (event.name === UTBETALING_FEILET && "utbetaling_id" in d) {
    await sendUtbetalingFeilet(container, d)
  } else if (event.name === STRIPE_KONTO_KLAR) {
    await sendKontoKlar(container, d)
  }
}

export const config: SubscriberConfig = { event: [UTBETALING_LAGET, UTBETALING_FEILET, STRIPE_KONTO_KLAR] }

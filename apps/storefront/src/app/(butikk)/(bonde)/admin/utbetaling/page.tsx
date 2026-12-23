import { hentUtbetaling } from "@lib/bk/utbetaling"
import { krevBonde } from "@modules/bk/bonde/vakt"
import Utbetalingsside from "@modules/bk/utbetaling/utbetaling"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { redirect } from "next/navigation"
import "styles/utbetaling.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.utbetaling")
  return { title: t("meta") }
}

// Utbetaling: kontoen hos Stripe, saldoen og utbetalingene. Medusa henter statusen fra Stripe hver gang siden åpnes,
// så den er oppdatert når hun kommer tilbake fra Stripes skjema (?fra=stripe).
export default async function Utbetaling() {
  await krevBonde("/admin/utbetaling")
  const utbetaling = await hentUtbetaling()
  // krevBonde har sjekket at hun er logget inn og godkjent, så null her betyr at innloggingen gikk ut imellom.
  if (!utbetaling) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/admin/utbetaling")}`)
  }
  return <Utbetalingsside u={utbetaling} />
}

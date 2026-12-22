import { hentAbonnement } from "@lib/bk/niva-handling"
import Abonnementside from "@modules/bk/abonnement/abonnement"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { redirect } from "next/navigation"
import "styles/abonnement.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.abonnement")
  return { title: t("meta") }
}

// Abonnementet: nivået hun har, prøven, og hva Gratis, Pro og Premium gir.
export default async function Abonnement() {
  const bonde = await krevBonde("/admin/abonnement")
  const abonnement = await hentAbonnement()
  // krevBonde har sjekket at hun er logget inn og godkjent, så null her betyr at innloggingen gikk ut imellom.
  if (!abonnement) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/admin/abonnement")}`)
  }
  return <Abonnementside abonnement={abonnement} merke={bonde.merke} />
}

import "server-only"
import { hentKunde, hentMinBonde } from "@lib/bk/api"
import { redirect } from "next/navigation"

// Sidene under /admin er bare for kontoer som hører til en godkjent bonde. Alle andre sendes til innloggingen,
// eller til søknaden om å bli bonde og svaret på den.
export async function krevBonde(neste: string) {
  const [kunde, bonde] = await Promise.all([hentKunde(), hentMinBonde()])
  if (!kunde) {
    redirect(`/logg-inn?neste=${encodeURIComponent(neste)}`)
  }
  if (bonde?.status !== "godkjent") {
    redirect("/konto/bli-bonde")
  }
  return bonde
}

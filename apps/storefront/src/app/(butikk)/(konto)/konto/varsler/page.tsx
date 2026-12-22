import { hentKontostatus } from "@lib/bk/folging"
import { hentKunde } from "@lib/bk/api"
import BekreftKonto from "@modules/bk/folg/bekreft-konto"
import Varselinnstillinger from "@modules/bk/folg/innstillinger"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Kontonav from "@modules/bk/ordre/kontonav"
import { redirect } from "next/navigation"
import "styles/varsler.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("folg.innstillinger")
  return { title: t("tittel"), robots: { index: false, follow: false } }
}

// FØLGER OG VARSLER under Min side: hva hun følger, nyhetsbrevet, hvor ofte, og «Stopp all e-post». Har kontoen ikke
// bevist adressen sin (Google, eller lenken i e-posten), sendes lenken «Koble varslene til kontoen din» første gang,
// og siden viser bare det, ikke varslene til adressen.
export default async function Kontovarsler() {
  const [kunde, status] = await Promise.all([hentKunde(), hentKontostatus({ sendKobling: true })])
  if (!kunde || !status) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/konto/varsler")}`)
  }
  const t = await getTranslations("konto.varsler")
  const navn = [kunde.first_name, kunde.last_name].filter(Boolean).join(" ") || kunde.email

  const nav = <Kontonav navn={navn} her="varsler" />

  if (!status.innstillinger) {
    return <BekreftKonto start={status.bekreftelse ?? { epost: kunde.email, sendt_at: null }} nav={nav} />
  }
  return <Varselinnstillinger start={status.innstillinger} lenke={null} nav={nav} />
}

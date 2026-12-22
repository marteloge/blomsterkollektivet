import { hentKunde } from "@lib/bk/api"
import { hentKundeSamtaler } from "@lib/bk/samtale"
import Kontonav from "@modules/bk/ordre/kontonav"
import Samtaleliste from "@modules/bk/samtale/liste"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { redirect } from "next/navigation"
import "styles/varsler.css"
import "styles/samtale.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("konto.meldinger")
  return { title: t("tittel"), robots: { index: false, follow: false } }
}

// MELDINGENE under Min side: samtalene som hører til kontoen, med bøndene. Bare samtaler som ble startet innlogget
// med denne kontoen står her, aldri noen bare fordi e-postadressen er den samme.
export default async function Meldinger() {
  const kunde = await hentKunde()
  if (!kunde) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/konto/meldinger")}`)
  }
  const [liste, t] = await Promise.all([hentKundeSamtaler(), getTranslations("konto.meldinger")])
  const navn = [kunde.first_name, kunde.last_name].filter(Boolean).join(" ") || kunde.email
  return (
    <div className="vs">
      <div className="vs-konto">
        <Kontonav navn={navn} her="meldinger" />
        <div className="innhold">
          <h1>{t("tittel")}</h1>
          <p className="konto-ingress">{t("ingress")}</p>
          <Samtaleliste samtaler={liste?.samtaler ?? []} base="/konto/meldinger" jeg="kunde" />
        </div>
      </div>
    </div>
  )
}

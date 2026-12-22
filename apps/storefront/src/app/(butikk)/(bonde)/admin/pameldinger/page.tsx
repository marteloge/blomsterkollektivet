import { hentPameldinger } from "@lib/bk/pamelding"
import { krevBonde } from "@modules/bk/bonde/vakt"
import Pameldinger from "@modules/bk/pamelding/pameldinger"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { redirect } from "next/navigation"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pamelding.admin")
  return { title: t("meta") }
}

// Påmeldingene til kursene og dagene hennes, der hun har valgt «Påmelding her» på Siden din.
export default async function Pameldingsside() {
  await krevBonde("/admin/pameldinger")
  const t = await getTranslations("pamelding.admin")
  const hendelser = await hentPameldinger()
  // krevBonde har sjekket at hun er logget inn og godkjent, så null her betyr at innloggingen gikk ut imellom.
  if (!hendelser) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/admin/pameldinger")}`)
  }
  return (
    <div className="bonde-oversikt">
      <header className="bonde-topp">
        <div>
          <h1>{t("tittel")}</h1>
          <p className="konto-ingress">{t("ingress")}</p>
        </div>
      </header>
      <Pameldinger hendelser={hendelser} />
    </div>
  )
}

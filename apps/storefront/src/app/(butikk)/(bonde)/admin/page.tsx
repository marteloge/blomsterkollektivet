import { hentSoknader } from "@lib/bk/api"
import { hentAbonnement } from "@lib/bk/niva-handling"
import { hentBondeoversikt } from "@lib/bk/oversikt"
import GjorNa from "@modules/bk/bonde/oversikt/gjor-na"
import Henvendelser from "@modules/bk/bonde/oversikt/henvendelser"
import Kommende from "@modules/bk/bonde/oversikt/kommende"
import SalgPerManed from "@modules/bk/bonde/oversikt/salg-per-maned"
import Tallkort from "@modules/bk/bonde/oversikt/tallkort"
import UteNa from "@modules/bk/bonde/oversikt/ute-na"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/oversikt.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("oversikt") }
}

// OVERSIKTEN: det som venter på bonden, salget, droppene som er ute, hendelsene og henvendelsene, i den rekkefølgen.
// Droppene og søknadene står på /admin/dropp.
export default async function Oversikt() {
  const bonde = await krevBonde("/admin")
  // Nivået er en ekstra i toppen: går det ikke å hente, vises oversikten uten det.
  const [t, format, o, abonnement] = await Promise.all([
    getTranslations("admin"),
    getFormatter(),
    hentBondeoversikt(),
    hentAbonnement().catch(() => null),
  ])
  // Samme liste over det som mangler i profilen som på /admin/dropp.
  const mangel = (["bilde", "omtale", "firmanavn", "orgnr", "epost"] as const)
    .filter((felt) => !bonde[felt])
    .map((felt) => t(`droppene.mangel.${felt}`))
  const fornavn = bonde.navn.trim().split(/\s+/)[0] || bonde.merke

  return (
    <div className="ov">
      <header className="ov-topp">
        <div>
          <h1>{t("oversikt.hei", { navn: fornavn })}</h1>
          <p className="konto-ingress">
            {bonde.merke}
            {abonnement && <> · {t("oversikt.niva", { niva: t(`abonnement.nivaer.${abonnement.niva}.navn`) })}</>}
          </p>
          <Link className="lenke" href={`/bonde/${bonde.handle}`}>
            {t("oversikt.offentligSide")}
          </Link>
        </div>
        <Link className="knapp" href="/admin/dropp/ny">
          {t("oversikt.sokOmNytt")}
        </Link>
      </header>
      <GjorNa gjor={o.gjor_na} mangel={mangel.length > 0 ? format.list(mangel, { type: "conjunction" }) : null} />
      <Tallkort o={o} />
      <UteNa o={o} />
      <SalgPerManed o={o} />
      <Kommende o={o} />
      <Henvendelser o={o} />
    </div>
  )
}

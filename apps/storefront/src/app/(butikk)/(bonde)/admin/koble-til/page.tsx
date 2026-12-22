import { hentSamtykke } from "@lib/bk/ki"
import { krevBonde } from "@modules/bk/bonde/vakt"
import Samtykke from "@modules/bk/ki/samtykke"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"
import "styles/api-nokler.css"
import "styles/ki.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.ki.samtykke")
  return { title: t("meta") }
}

// GODKJENN TILKOBLINGEN (/admin/koble-til?foresporsel=…). Hit sender /oauth/authorize i backend bonden når Claude
// eller ChatGPT ber om tilgang. Hun logger inn som vanlig, ser hvem som spør og hvor svaret går, velger tilgangene og
// godkjenner eller avviser. Uten Premium kan hun bare avvise. Se docs/api-og-mcp.md og apps/backend/src/lib/oauth.ts.
export default async function KobleTil(props: { searchParams: Promise<{ foresporsel?: string }> }) {
  const { foresporsel: id = "" } = await props.searchParams
  const her = `/admin/koble-til?foresporsel=${encodeURIComponent(id)}`
  await krevBonde(her)
  const t = await getTranslations("admin.ki.samtykke")
  const grunnlag = id ? await hentSamtykke(id) : null
  if (grunnlag === "logg-inn") {
    redirect(`/logg-inn?neste=${encodeURIComponent(her)}`)
  }

  if (!grunnlag) {
    return (
      <div className="bonde-side apin">
        <h1>{t("utlopt.tittel")}</h1>
        <p className="konto-ingress">{t("utlopt.tekst")}</p>
        <Link className="knapp kontur" href="/admin/ki">
          {t("tilKi")}
        </Link>
      </div>
    )
  }

  const { foresporsel, premium, persontilganger } = grunnlag
  const { klient } = foresporsel
  return (
    <div className="bonde-side apin">
      <h1>{t("tittel", { navn: klient.navn })}</h1>
      <div className="ki-klient">
        <p>
          {klient.type === "cimd" && klient.vert
            ? t("dokument", { vert: klient.vert })
            : t("navnOppgitt")}
        </p>
        <p>
          {t.rich("svarTil", {
            vert: foresporsel.redirect_vert,
            b: (tekst) => <strong className="ki-vert">{tekst}</strong>,
          })}
        </p>
        {foresporsel.lokal && <p className="ki-advarsel">{t("lokal")}</p>}
      </div>

      {!premium && (
        <section className="apin-las" aria-labelledby="ki-las-tittel">
          <span className="apin-merke">Premium</span>
          <h2 id="ki-las-tittel">{t("premium.tittel")}</h2>
          <p>{t("premium.tekst")}</p>
          <Link className="knapp" href="/admin/abonnement">
            {t("premium.lenke")}
          </Link>
        </section>
      )}

      <Samtykke foresporsel={foresporsel} premium={premium} persontilganger={persontilganger} />
    </div>
  )
}

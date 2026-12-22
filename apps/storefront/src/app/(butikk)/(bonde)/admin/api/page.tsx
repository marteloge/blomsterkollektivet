import { hentLogg, hentNokler } from "@lib/bk/api-nokler"
import Apinokler from "@modules/bk/api-nokler/apinokler"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"
import "styles/api-nokler.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.api")
  return { title: t("meta") }
}

// Adressen til API-et, for beskrivelsen (openapi.json). Den samme serveren som butikken henter fra.
const BACKEND = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"

// API-NØKLENE (/admin/api): nøklene til bondens egne systemer og KI, hva hver kan gjøre, hendelsene som venter på at
// hun bekrefter e-posten til følgerne, og loggen over det nøklene har gjort. Se docs/api-og-mcp.md.
// Uten Premium står låsen øverst. Nøklene hun har, vises likevel, så hun kan trekke dem tilbake.
export default async function Api() {
  await krevBonde("/admin/api")
  const [oversikt, logg] = await Promise.all([hentNokler(), hentLogg()])
  if (!oversikt || !logg) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/admin/api")}`)
  }
  const t = await getTranslations("admin.api")
  const beskrivelse = `${BACKEND}/bondeapi/v1/openapi.json`

  return (
    <div className="bonde-side apin">
      <h1>{t("tittel")}</h1>
      <div className="konto-ingress">
        <p>{t("ingress")}</p>
        <p>
          {t.rich("beskrivelse", {
            lenke: (tekst) => (
              <a className="lenke" href={beskrivelse} target="_blank" rel="noreferrer">
                {tekst}
              </a>
            ),
          })}
        </p>
        <p>
          {t.rich("ki", {
            lenke: (tekst) => (
              <Link className="lenke" href="/admin/ki">
                {tekst}
              </Link>
            ),
          })}
        </p>
      </div>

      {!oversikt.api && (
        <section className="apin-las" aria-labelledby="apin-las-tittel">
          <span className="apin-merke">Premium</span>
          <h2 id="apin-las-tittel">{t("las.tittel")}</h2>
          <p>{t("las.tekst")}</p>
          <Link className="knapp" href="/admin/abonnement">
            {t("las.lenke")}
          </Link>
        </section>
      )}

      <Apinokler oversikt={oversikt} logg={logg} />
    </div>
  )
}

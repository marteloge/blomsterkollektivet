import { hentTilkoblinger } from "@lib/bk/ki"
import { krevBonde } from "@modules/bk/bonde/vakt"
import Tilkoblinger from "@modules/bk/ki/tilkoblinger"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"
import "styles/api-nokler.css"
import "styles/ki.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.ki")
  return { title: t("meta") }
}

// KOBLE TIL KI (/admin/ki): adressen til MCP-tjenesten, hvordan hun kobler til Claude og ChatGPT, og KI-tjenestene
// som er koblet til, med «Koble fra». Uten Premium står låsen øverst, og tilkoblingene vises så hun kan koble dem fra.
// Loggen over det KI-en har endret, er den samme som for nøklene (/admin/api). Se docs/api-og-mcp.md.
export default async function Ki() {
  await krevBonde("/admin/ki")
  const oversikt = await hentTilkoblinger()
  if (!oversikt) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/admin/ki")}`)
  }
  const t = await getTranslations("admin.ki")

  return (
    <div className="bonde-side apin">
      <h1>{t("tittel")}</h1>
      <div className="konto-ingress">
        <p>{t("ingress")}</p>
        <p>
          {t.rich("logg", {
            lenke: (tekst) => (
              <Link className="lenke" href="/admin/api">
                {tekst}
              </Link>
            ),
          })}
        </p>
      </div>

      {!oversikt.premium && (
        <section className="apin-las" aria-labelledby="ki-las-tittel">
          <span className="apin-merke">Premium</span>
          <h2 id="ki-las-tittel">{t("las.tittel")}</h2>
          <p>{t("las.tekst")}</p>
          <Link className="knapp" href="/admin/abonnement">
            {t("las.lenke")}
          </Link>
        </section>
      )}

      <Tilkoblinger tilkoblinger={oversikt.tilkoblinger} adresse={oversikt.adresse} premium={oversikt.premium} />
    </div>
  )
}

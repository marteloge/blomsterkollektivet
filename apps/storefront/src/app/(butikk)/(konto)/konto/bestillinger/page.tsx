import { hentKunde } from "@lib/bk/api"
import { hentMineBestillinger } from "@lib/bk/ordre"
import { kr } from "@modules/bk/felles/format"
import Kontonav from "@modules/bk/ordre/kontonav"
import { statusnokkel } from "@modules/bk/ordre/status"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"
import "styles/varsler.css"
import "styles/ordre.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ordre.meta")
  return { title: t("konto"), robots: { index: false, follow: false } }
}

// BESTILLINGENE under Min side: det kunden har bestilt i dropp, med status og sporing. Én bestilling åpnes med
// kvitteringen (/konto/bestillinger/<id>).
export default async function Bestillinger() {
  const [kunde, bestillinger] = await Promise.all([hentKunde(), hentMineBestillinger()])
  if (!kunde || !bestillinger) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/konto/bestillinger")}`)
  }
  const [t, ts, format] = await Promise.all([getTranslations("ordre.konto"), getTranslations("ordre.status"), getFormatter()])
  const navn = [kunde.first_name, kunde.last_name].filter(Boolean).join(" ") || kunde.email
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Oslo" })

  return (
    <div className="vs">
      <div className="vs-konto">
        <Kontonav navn={navn} her="bestillinger" />
        <div className="innhold">
          <h1>{t("tittel")}</h1>
          <p className="konto-ingress">{t("ingress")}</p>
          {bestillinger.length === 0 ? (
            <p className="ordre-status">
              {t("ingen")}{" "}
              <Link className="lenke" href="/dropp">
                {t("seDropp")}
              </Link>
            </p>
          ) : (
            <ul className="ordre-kunde">
              {bestillinger.map((b) => (
                <li key={b.id}>
                  <div>
                    <h2>
                      {t("fra", {
                        dropp: b.dropp.navn,
                        merke: format.list([b.merke, ...b.medbonder], { type: "conjunction" }),
                      })}
                    </h2>
                    <p>
                      {t("nummer", { nummer: b.nummer })} · {t("bestilt", { dato: dato(b.dato) })} ·{" "}
                      {t("plugger", { antall: b.plugger })} · {kr(b.total)}
                    </p>
                    <p>
                      {b.henting
                        ? t("hentes", { navn: b.henting.navn, poststed: b.henting.poststed })
                        : b.status === "sendt" && b.sendt_at
                          ? t("sendt", { dato: dato(b.sendt_at) })
                          : t("sendes", { sendes: b.dropp.sendes })}
                      {b.sporingsnummer && ` · ${t("sporing", { nummer: b.sporingsnummer })}`}
                    </p>
                  </div>
                  <span className="ordre-lapp" data-status={b.status}>
                    {ts(statusnokkel(b))}
                  </span>
                  <Link className="lenke" href={`/konto/bestillinger/${b.id}`}>
                    {t("se")}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

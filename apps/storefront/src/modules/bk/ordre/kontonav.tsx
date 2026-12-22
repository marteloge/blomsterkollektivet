import { loggUt } from "@lib/bk/konto"
import { hentKundeUlest } from "@lib/bk/samtale"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/samtale.css"

// Menyen under Min side på bestillingene, meldingene og Følger og varsler (styles/varsler.css). Tallet ved «Meldinger»
// er samtalene med nye meldinger, og hentes her, så alle sidene med menyen viser det.
export default async function Kontonav({ navn, her }: { navn: string; her: "bestillinger" | "meldinger" | "varsler" }) {
  const [t, to, tm, ulest] = await Promise.all([
    getTranslations("konto.varsler"),
    getTranslations("ordre.konto"),
    getTranslations("konto.meldinger"),
    hentKundeUlest(),
  ])
  return (
    <nav className="kontonav" aria-label={t("nav")}>
      <p className="kontonavn">
        <b>{navn}</b>
        {t("minSide")}
      </p>
      <ul>
        <li>
          <Link href="/konto">{t("konto")}</Link>
        </li>
        <li>
          <Link href="/konto/bestillinger" aria-current={her === "bestillinger" ? "page" : undefined}>
            {to("tittel")}
          </Link>
        </li>
        <li>
          <Link href="/konto/meldinger" aria-current={her === "meldinger" ? "page" : undefined}>
            {tm("tittel")}
            {ulest > 0 && (
              <span className="sa-menytall">
                <span aria-hidden="true">{ulest}</span>
                <span className="sa-skjult">{tm("antall", { antall: ulest })}</span>
              </span>
            )}
          </Link>
        </li>
        <li>
          <Link href="/konto/varsler" aria-current={her === "varsler" ? "page" : undefined}>
            {t("tittel")}
          </Link>
        </li>
        <li>
          <form action={loggUt}>
            <button>{t("loggUt")}</button>
          </form>
        </li>
      </ul>
    </nav>
  )
}

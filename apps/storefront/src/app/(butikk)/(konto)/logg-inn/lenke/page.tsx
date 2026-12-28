import { hentKunde } from "@lib/bk/api"
import { LENKEKAKE, lesLenkekake, NESTE_ETTER_INNLOGGING, trygg } from "@lib/bk/innlogging"
import { loggInnMedLenke } from "@lib/bk/konto"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { cookies } from "next/headers"
import Link from "next/link"
import { redirect } from "next/navigation"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("konto")
  return { title: t("lenke.tittel"), robots: { index: false, follow: false } }
}

// INNLOGGING MED LENKE FRA E-POSTEN. Siden gjør ingenting før hun trykker på knappen (POST), så en lenkeskanner
// ikke kan bruke lenken. Nøkkelen ligger i en kake (lenke/[nokkel]/route.ts).
export default async function Lenkeside() {
  const kaker = await cookies()
  if (await hentKunde()) {
    redirect(trygg(kaker.get(NESTE_ETTER_INNLOGGING)?.value))
  }
  const t = await getTranslations("konto")
  const lenke = lesLenkekake(kaker.get(LENKEKAKE)?.value)

  return (
    <div className="konto-dor">
      <h1>{t("lenke.tittel")}</h1>
      {lenke ? (
        <>
          {/* Adressen kommer fra lenken og er ikke kontrollert: bare som tekst. */}
          <p className="konto-ingress">{lenke.epost ? t("lenke.som", { epost: lenke.epost }) : t("lenke.ingress")}</p>
          <form className="konto-skjema" action={loggInnMedLenke}>
            <button className="knapp">{t("lenke.knapp")}</button>
          </form>
        </>
      ) : (
        <>
          <p className="konto-ingress">{t("lenke.ugyldig")}</p>
          <p className="konto-lenker">
            <Link className="lenke" href="/logg-inn">
              {t("lenke.beOmNy")}
            </Link>
          </p>
        </>
      )}
    </div>
  )
}

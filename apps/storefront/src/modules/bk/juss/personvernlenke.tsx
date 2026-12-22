import { useTranslations } from "next-intl"
import Link from "next/link"

// «Slik bruker vi opplysningene»: lenken til /personvern ved skjemaene som tar imot navn eller e-post. I widgetene
// står skjemaet i en ramme på bondens nettside, så der åpnes personvernet i en ny fane (nyFane), med widgetenes
// egen lenkeklasse (styles/innebygd.css).
export default function Personvernlenke({ nyFane = false }: { nyFane?: boolean }) {
  const t = useTranslations("juss.lenker")
  return nyFane ? (
    <a className="ib-lenke" href="/personvern" target="_blank" rel="noopener">
      {t("opplysninger")}
    </a>
  ) : (
    <Link className="lenke" href="/personvern">
      {t("opplysninger")}
    </Link>
  )
}

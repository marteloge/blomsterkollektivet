import { useTranslations } from "next-intl"
import Link from "next/link"

// SLIK KOMMER DU I GANG: de fire stegene, og avslutningen med søknaden og prisene, på en avrundet flate i den dempede
// bunnfargen (k-forbonder i skissen).

const STEG = ["sok", "godkjent", "siden", "dropp"] as const

export default function KomIGang() {
  const t = useTranslations("forbonder")
  return (
    <section className="kapittel k-forbonder" id="kom-i-gang" aria-labelledby="h-kom-i-gang">
      <div className="bredde">
        <header className="kapittelhode">
          <h2 id="h-kom-i-gang">{t("komIGang.tittel")}</h2>
        </header>
        <ol className="steg">
          {STEG.map((steg) => (
            <li key={steg}>
              <b>{t(`komIGang.steg.${steg}.tittel`)}</b>
              {t(`komIGang.steg.${steg}.tekst`)}
            </li>
          ))}
        </ol>
        <div className="forbonderflate">
          <div className="kapittelhode">
            <h2>{t("komIGang.slutt.tittel")}</h2>
            <p>{t("komIGang.slutt.tekst")}</p>
            <div className="knapprad">
              <Link className="knapp" href="/konto/bli-bonde">
                {t("sok")}
              </Link>
              <Link className="knapp lett" href="/priser">
                {t("sePrisene")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

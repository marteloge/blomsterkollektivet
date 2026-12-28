import { useTranslations } from "next-intl"

// Når sortene ikke kan hentes (Medusa svarer ikke), står overskriften og en beskjed i stedet for en tom side.
// Lenken laster siden på nytt med samme adresse.
export default function Feilmelding({ tittel }: { tittel: string }) {
  const t = useTranslations("bibliotek")
  return (
    <div className="bredde feilmelding">
      <h1>{tittel}</h1>
      <div className="tomt">
        <p className="tomttittel">{t("feil.tittel")}</p>
        <p>{t("feil.tekst")}</p>
        <p>
          <a className="lenke" href="">
            {t("feil.igjen")}
          </a>
        </p>
      </div>
    </div>
  )
}

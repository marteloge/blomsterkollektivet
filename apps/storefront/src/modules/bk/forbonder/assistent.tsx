import { useTranslations } from "next-intl"
import Link from "next/link"
import { Blomsterhode, Idag, Status } from "./deler"

// 05 ASSISTENTEN: teksten til venstre, en telefon med en samtale til høyre. Boblene kommer én og én første gang
// telefonen er i bildet (pitchskript.tsx). «Koble til KI» (/admin/ki, MCP) er bygget for Premium, men tjenesten er
// ikke lagt ut ennå. Derfor halv prikk, og teksten lover ikke at det kan brukes i dag. Samtalen er et eksempel.

const PUNKTER = ["1", "2", "3"] as const
const SAMTALE: ["jeg" | "den", string][] = [
  ["jeg", "1"],
  ["den", "2"],
  ["jeg", "3"],
  ["den", "4"],
  ["jeg", "5"],
  ["den", "6"],
]

export default function Assistent() {
  const t = useTranslations("forbonder")
  return (
    <section className="kapittel k-assistent" id="assistent" data-pitch="" aria-labelledby="h-assistent">
      <div className="bredde assistentflate">
        <header className="kapittelhode">
          <Idag>{t("assistent.idag")}</Idag>
          <h2 id="h-assistent">{t("assistent.tittel")}</h2>
          <p>{t("assistent.tekst")}</p>
          <ul className="punkter">
            {PUNKTER.map((punkt) => (
              <li key={punkt}>{t(`assistent.punkter.${punkt}`)}</li>
            ))}
          </ul>
          <p className="pitchvalg">
            <Status type="forst">{t("assistent.status")}</Status>
            <Link className="pil" href="/priser">
              {t("assistent.premium")}
            </Link>
          </p>
        </header>
        <figure className="telefon">
          <p className="telefontopp">
            <span className="ansikt">
              <Blomsterhode navn="candy" />
            </span>
            {t("assistent.topp")}
          </p>
          <ol className="samtale" aria-label={t("assistent.etikett")}>
            {SAMTALE.map(([hvem, linje]) => (
              <li key={linje} className={hvem}>
                <span className="skjult">{t(`assistent.${hvem}`)} </span>
                {t(`assistent.samtale.${linje}`)}
              </li>
            ))}
          </ol>
          <p className="snakk" aria-hidden="true">
            <svg viewBox="0 0 20 20">
              <rect x="7" y="2.5" width="6" height="10" rx="3" />
              <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" />
            </svg>
            {t("assistent.snakk")}
          </p>
          <figcaption>{t("assistent.eksempel")}</figcaption>
        </figure>
      </div>
    </section>
  )
}

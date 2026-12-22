import { EPOST } from "@modules/bk/felles/bunn"
import { useTranslations } from "next-intl"
import { Blomsterhode, Idag, Status } from "./deler"

// 06 FORHANDLERNE: salg av bunter med snittblomster til butikker. Ikke bygget og ikke lovet (docs/stilker.md), så
// merket er en ring («Kommer»). Tegningen til venstre har stiplet kant: ukelisten bonden kan legge ut, og en
// bestilling fra en butikk. Alt i den er et eksempel.

// [blomsterhode, nøkkelen til sorten, antall bunter]
const UKELISTE: [string, string, number][] = [
  ["candy", "skabiosa", 12],
  ["sensation", "kosmos", 20],
  ["zinnia-korall", "zinnia", 8],
  ["kornblomst", "kornblomst", 15],
]

export default function Forhandlere() {
  const t = useTranslations("forbonder.forhandlere")
  const tf = useTranslations("forbonder")
  return (
    <section className="kapittel k-forhandlere" id="forhandlere" data-pitch="" aria-labelledby="h-forhandlere">
      <div className="bredde forhandlerflate">
        <figure className="ukeliste">
          <p className="eksempel">{t("eksempel")}</p>
          <h3>{t("uke", { gard: tf("eksempelgard") })}</h3>
          <ul>
            {UKELISTE.map(([hode, sort, antall]) => (
              <li key={sort}>
                <Blomsterhode navn={hode} />
                <span>
                  <b>{t(`sorter.${sort}`)}</b>
                  {t("bunt")}
                </span>
                <i>{t("antall", { antall })}</i>
              </li>
            ))}
          </ul>
          <figcaption>
            <b>{t("bestilling.tittel")}</b>
            {t("bestilling.tekst")}
          </figcaption>
        </figure>
        <header className="kapittelhode">
          <Idag>{t("idag")}</Idag>
          <h2 id="h-forhandlere">{t("tittel")}</h2>
          <p>{t("tekst")}</p>
          <p>{t("ikke")}</p>
          <p className="pitchvalg">
            <a className="knapp" href={`mailto:${EPOST}?subject=${encodeURIComponent(t("emne"))}`}>
              {t("knapp")}
            </a>
            <Status type="kommer">{tf("status.kommer")}</Status>
          </p>
        </header>
      </div>
    </section>
  )
}

import { useTranslations } from "next-intl"
import Link from "next/link"
import { Blomsterhode, Idag, Status } from "./deler"

// 04 ARRANGEMENTER, på det blå feltet (blåtrykk snudd): kurs, selvplukk, marked og åpen hage med påmelding, og under
// dem følgerne, forespørslene og omtalene. Alt dette virker i dag på bondens side. Betaling for kurs er ikke bygget,
// så merket er delt. Bildene, e-posten, forespørselen og omtalen er eksempler og merket slik.

// [bildet i public/landing/gard, bredde, høyde, nøkkelen til teksten]. Fra Unsplash, under Unsplash-lisensen
// (design/runde13/assets/KILDER.md, «gard/»). De står for bildene bonden selv laster opp.
const HENDELSER: [string, number, number, string][] = [
  ["kurs-drivhus", 720, 480, "drivhus"],
  ["kurs-bord", 480, 720, "bord"],
  ["marked", 720, 540, "marked"],
  ["hage-sti", 480, 720, "hage"],
  ["bukett-kosmos", 687, 720, "bukett"],
  ["georginer", 720, 480, "selvplukk"],
]

export default function Arrangementer() {
  const t = useTranslations("forbonder")
  const gard = t("eksempelgard")
  return (
    <section className="kapittel k-snart" id="arrangementer" data-pitch="" aria-labelledby="h-arrangementer">
      <div className="tegnebrett">
        <div className="brettpynt" aria-hidden="true">
          <i className="m-pion" />
          <i className="m-ranunkel" />
        </div>
        <div className="bredde">
          <div className="snarttopp">
            <header className="kapittelhode">
              <Idag>{t("arrangementer.idag")}</Idag>
              <h2 id="h-arrangementer">{t("arrangementer.tittel")}</h2>
              <p>{t("arrangementer.tekst")}</p>
              <p className="kmerke">
                <Status type="na">{t("arrangementer.statusNa")}</Status>
                <Status type="kommer">{t("arrangementer.statusKommer")}</Status>
              </p>
            </header>
            <span className="pynt pynt-snart" aria-hidden="true">
              <i className="m-tulipan" />
              <i className="m-ranunkel" />
            </span>
          </div>

          <div className="snartdel" id="skjer">
            <h3 className="bandtittel">{t("arrangementer.hendelser.tittel")}</h3>
            <p>{t("arrangementer.hendelser.tekst")}</p>
            <p className="eksempel">{t("eksempel")}</p>
            <ul className="hendelser">
              {HENDELSER.map(([bilde, bredde, hoyde, id]) => (
                <li key={id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/landing/gard/${bilde}.jpg`}
                    alt={t(`arrangementer.hendelser.${id}.alt`)}
                    width={bredde}
                    height={hoyde}
                    loading="lazy"
                  />
                  <div>
                    <span className="type">{t(`arrangementer.hendelser.${id}.type`)}</span>
                    <h4>{t(`arrangementer.hendelser.${id}.tittel`)}</h4>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="snartrad">
            <div className="snartdel">
              <h3 className="bandtittel">{t("arrangementer.folg.tittel")}</h3>
              <p>{t("arrangementer.folg.tekst")}</p>
              <article className="epost-kort" aria-label={t("arrangementer.folg.etikett")}>
                <p className="eksempel">{t("eksempel")}</p>
                <dl className="epost-hode">
                  <div>
                    <dt>{t("arrangementer.folg.fra")}</dt>
                    <dd>{t.rich("arrangementer.folg.via", { gard, b: (del) => <b>{del}</b> })}</dd>
                  </div>
                  <div>
                    <dt>{t("arrangementer.folg.emne")}</dt>
                    <dd>{t("arrangementer.folg.emneTekst", { gard })}</dd>
                  </div>
                </dl>
                <div className="epost-kropp">
                  <p className="epost-logo">Blomsterkollektivet</p>
                  <h3>{t("arrangementer.folg.overskrift")}</h3>
                  <p>{t("arrangementer.folg.brodtekst", { gard })}</p>
                  <div className="epost-hoder" aria-hidden="true">
                    {["marshmallow", "candy", "lavender", "banana", "ringblomst"].map((navn) => (
                      <Blomsterhode key={navn} navn={navn} />
                    ))}
                  </div>
                  <span className="epost-knapp">{t("arrangementer.folg.knapp")}</span>
                </div>
                <p className="epost-fot">{t("arrangementer.folg.fot", { gard })}</p>
              </article>
            </div>

            <div className="snartdel">
              <h3 className="bandtittel">{t("arrangementer.foresporsel.tittel")}</h3>
              <p>{t("arrangementer.foresporsel.tekst")}</p>
              <figure className="foresporsel">
                <p className="eksempel">{t("eksempel")}</p>
                <h4>{t("arrangementer.foresporsel.ny")}</h4>
                <dl className="fs-felt">
                  {(["anledning", "blomster", "sted"] as const).map((felt) => (
                    <div key={felt}>
                      <dt>{t(`arrangementer.foresporsel.${felt}`)}</dt>
                      <dd>{t(`arrangementer.foresporsel.${felt}Verdi`)}</dd>
                    </div>
                  ))}
                </dl>
                <blockquote className="fs-sammen">{t("arrangementer.foresporsel.melding")}</blockquote>
              </figure>
            </div>

            <div className="snartdel" id="omtaler">
              <h3 className="bandtittel">{t("arrangementer.omtaler.tittel")}</h3>
              <p>{t("arrangementer.omtaler.tekst")}</p>
              <figure className="omtale">
                <p className="eksempel">{t("eksempel")}</p>
                <blockquote>
                  <p>{t("arrangementer.omtaler.sitat")}</p>
                </blockquote>
                <figcaption>{t("arrangementer.omtaler.hvem")}</figcaption>
                <div className="svar">
                  <p>
                    <b>{t("arrangementer.omtaler.svarFra", { gard })}</b>
                    {t("arrangementer.omtaler.svar")}
                  </p>
                </div>
              </figure>
            </div>
          </div>

          <div className="snartslutt">
            <p>{t("arrangementer.slutt")}</p>
            <Link className="knapp" href="/konto/bli-bonde">
              {t("sok")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

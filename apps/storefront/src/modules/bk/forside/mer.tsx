import type { Tilbudstype } from "@lib/bk/bondeside-typer"
import { kartadresse, TOMT_FILTER } from "@lib/bk/kart-typer"
import { useTranslations } from "next-intl"
import Link from "next/link"
import Stempel from "./stempel"

// MER ENN PLANTER: det blå feltet fra design/runde13/anbefalt/index.html (.tegnebrett, «Dette kommer i 2027» i skissen).
// Alt her virker i dag, så det er skrevet om til det: hva som skjer hos bøndene (hver type går til kartet med det
// filteret), å følge en bonde, forespørsel til bryllup og fest, og omtalene. Fanene og Følg-knappene i skissen later
// som de lagrer noe, og er ikke tatt med. E-posten er et eksempel og er merket slik, uten navn på noen bonde.
// hoder: blomsterhoder fra plantebiblioteket til e-posten.

// Bildene står for det bøndene selv legger ut. Fra Unsplash (design/runde13/assets/KILDER.md, «gard/»), ikke fra
// noen av bøndene i butikken.
const SKJER: [Tilbudstype, string][] = [
  ["kurs", "kurs-drivhus"],
  ["selvplukk", "georginer"],
  ["aapen_hage", "hage-sti"],
  ["marked", "marked"],
  ["buketter", "bukett-kosmos"],
]

export default function Mer({ hoder }: { hoder: string[] }) {
  const t = useTranslations("forside.mer")
  const tilbud = useTranslations("bonde.tilbud.navn")
  return (
    <section className="kapittel k-snart" id="mer" aria-labelledby="h-mer">
      <div className="tegnebrett">
        <div className="brettpynt" aria-hidden="true">
          <i className="m-pion"></i>
          <i className="m-georgine"></i>
        </div>
        <div className="bredde">
          <div className="snarttopp">
            <header className="kapittelhode" data-vis="">
              <h2 id="h-mer">{t("tittel")}</h2>
              <p>{t("tekst")}</p>
            </header>
            <span className="pynt pynt-snart" aria-hidden="true">
              <i className="m-tulipan"></i>
              <i className="m-ranunkel"></i>
              <Stempel id="ring-mer" klasse="" ring={t("stempel")} midt={t("stempelMidt")} />
            </span>
          </div>

          <div className="snartdel" id="skjer">
            <h3 className="bandtittel">{t("skjer.tittel")}</h3>
            <p>{t("skjer.tekst")}</p>
            <ul className="hendelser" data-vis="">
              {SKJER.map(([type, bilde]) => (
                <li key={type}>
                  <Link href={kartadresse({ ...TOMT_FILTER, tilbud: [type] }, false)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/landing/gard/${bilde}.jpg`} alt={t(`skjer.alt.${type}`)} loading="lazy" />
                    <span className="hendelsetekst">
                      <span className="type">{t("skjer.finn")}</span>
                      <b>{tilbud(type)}</b>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="snartrad" data-vis="">
            <div className="snartdel" id="folg">
              <h3 className="bandtittel">{t("folg.tittel")}</h3>
              <p>{t("folg.tekst")}</p>
              <article className="epost-kort" aria-label={t("folg.etikett")}>
                <dl className="epost-hode">
                  <div>
                    <dt>{t("folg.fra")}</dt>
                    <dd>{t.rich("folg.avsender", { b: (del) => <b>{del}</b> })}</dd>
                  </div>
                  <div>
                    <dt>{t("folg.emne")}</dt>
                    <dd>{t("folg.emnetekst")}</dd>
                  </div>
                </dl>
                <div className="epost-kropp">
                  <p className="epost-topp">
                    <span className="epost-logo">Blomsterkollektivet</span>
                    <span className="eksempel">{t("folg.eksempel")}</span>
                  </p>
                  <h4>{t("folg.overskrift")}</h4>
                  <p>{t("folg.brodtekst")}</p>
                  {hoder.length > 0 && (
                    <div className="epost-hoder">
                      {hoder.map((hode) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={hode} src={hode} alt="" loading="lazy" />
                      ))}
                    </div>
                  )}
                  <dl className="epost-tall">
                    <div>
                      <dt>{t("folg.frist")}</dt>
                      <dd>{t("folg.fristVerdi")}</dd>
                    </div>
                    <div>
                      <dt>{t("folg.sendes")}</dt>
                      <dd>{t("folg.sendesVerdi")}</dd>
                    </div>
                  </dl>
                  <span className="epost-knapp">{t("folg.knapp")}</span>
                </div>
                <p className="epost-fot">{t.rich("folg.fot", { u: (del) => <u>{del}</u> })}</p>
              </article>
              <p className="delvalg">
                <Link className="pil" href="/bonde">
                  {t("folg.lenke")}
                </Link>
              </p>
            </div>

            <div className="snartdel" id="foresporsel">
              <h3 className="bandtittel">{t("foresporsel.tittel")}</h3>
              <p>{t("foresporsel.tekst")}</p>
              <div className="fs-kort">
                {/* Fra Unsplash, som bildene i forespørselen (modules/bk/foresporsel/valg.ts). */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/foresporsel/brud.webp" alt={t("foresporsel.alt")} loading="lazy" />
                <ol className="fs-steg">
                  <li>{t("foresporsel.steg1")}</li>
                  <li>{t("foresporsel.steg2")}</li>
                  <li>{t("foresporsel.steg3")}</li>
                </ol>
                <Link className="knapp" href="/foresporsel">
                  {t("foresporsel.knapp")}
                </Link>
              </div>
            </div>

            <div className="snartdel" id="omtaler">
              <h3 className="bandtittel">{t("omtaler.tittel")}</h3>
              <p>{t("omtaler.tekst")}</p>
              <ul className="omtaleregler">
                {(["handlet", "merket", "svar"] as const).map((regel) => (
                  <li key={regel}>
                    <b>{t(`omtaler.${regel}.tittel`)}</b>
                    {t(`omtaler.${regel}.tekst`)}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="snartslutt">
            <p>{t("slutt.tekst")}</p>
            <Link className="knapp" href="/bonde">
              {t("slutt.knapp")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

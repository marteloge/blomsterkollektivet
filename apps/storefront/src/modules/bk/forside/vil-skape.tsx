import { useTranslations } from "next-intl"
import Link from "next/link"
import Stempel from "./stempel"

// DETTE VIL VI SKAPE: det blå feltet fra design/runde13/anbefalt/index.html (.tegnebrett), skrevet om 2026-12-27 etter
// Marte. Det er ennå for få bønder til at kurs, selvplukk og resten kan vises med lenker til kartet, så feltet sier hva vi
// vil skape, ikke hva som skjer nå. Merket øverst og merket på hvert bilde har en tom ring (.status uten .s-na), som et
// dropp som ikke er åpent. Bildene er ikke lenker, og ingen side det ville vist til, har noe å vise ennå. Bare veien til
// nyhetsbrevet og til bøndene er lenker.

// [hva, bildet]. Bildene er fra Unsplash (design/runde13/assets/KILDER.md, «gard/», og forespørselen), ikke fra noen av
// bøndene i butikken. Omtalene har ikke noe bilde som passer, så der står fem tegnede stjerner.
const TING = [
  ["kurs", "/landing/gard/kurs-drivhus.jpg"],
  ["selvplukk", "/landing/gard/georginer.jpg"],
  ["aapenHage", "/landing/gard/hage-sti.jpg"],
  ["marked", "/landing/gard/marked.jpg"],
  ["bryllup", "/foresporsel/brud.webp"],
  ["omtaler", null],
] as const

export default function VilSkape() {
  const t = useTranslations("forside.vilSkape")
  return (
    <section className="kapittel k-snart" id="mer" aria-labelledby="h-mer">
      <div className="tegnebrett vilskape">
        <div className="bredde">
          <div className="snarttopp">
            <header className="kapittelhode" data-vis="">
              <p className="kmerke">
                <span className="status">{t("merke")}</span>
              </p>
              <h2 id="h-mer">{t("tittel")}</h2>
              <p>{t("tekst")}</p>
            </header>
            <span className="pynt pynt-snart" aria-hidden="true">
              <i className="m-tulipan"></i>
              <i className="m-ranunkel"></i>
              <Stempel id="ring-mer" klasse="" ring={t("stempel")} midt={t("stempelMidt")} />
            </span>
          </div>

          <ul className="skapeliste" aria-label={t("liste")} data-vis="">
            {TING.map(([ting, bilde]) => (
              <li key={ting}>
                <span className="skapebilde">
                  {bilde ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={bilde} alt={t(`alt.${ting}`)} loading="lazy" />
                  ) : (
                    <span className="stjerner" aria-hidden="true">
                      <i></i>
                      <i></i>
                      <i></i>
                      <i></i>
                      <i></i>
                    </span>
                  )}
                  <span className="status">{t("kommer")}</span>
                </span>
                <span className="skapenavn">{t(`ting.${ting}`)}</span>
              </li>
            ))}
          </ul>

          <p className="skapevalg">
            <a className="pil" href="#nyhetsbrev">
              {t("brev")}
            </a>
            <Link className="pil" href="/bonde">
              {t("bonder")}
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}

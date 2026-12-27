import { useTranslations } from "next-intl"
import Link from "next/link"
import Stempel from "./stempel"

// DETTE VIL VI SKAPE: det blå feltet fra design/runde13/anbefalt/index.html (.tegnebrett), skrevet om 2026-12-27 etter
// Marte. Det er ennå for få bønder til at kurs, selvplukk og resten kan vises med lenker til kartet, så feltet sier hva vi
// vil skape, ikke hva som skjer nå. Merket har en tom ring (.status uten .s-na), som et dropp som ikke er åpent.
// Ingen bilder, eksempler eller lenker til sider som er tomme: bare veien til nyhetsbrevet og til bøndene. Feltet er så
// lavt at de store snittblomstene i bunnen (.brettpynt) ville lagt seg under ordene, så de er ikke med.

const TING = ["kurs", "selvplukk", "aapenHage", "marked", "bryllup", "omtaler"] as const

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
            {TING.map((ting) => (
              <li key={ting}>{t(`ting.${ting}`)}</li>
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

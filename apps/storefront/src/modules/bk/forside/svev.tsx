import Hode from "@modules/bk/felles/hode"
import { useTranslations } from "next-intl"
import localFont from "next/font/local"
import Link from "next/link"

// TOPPEN PÅ FORSIDEN, «Svev» (Marte 2026-12-29). Fra Svev-pakken: Svev-original.pdf er fasiten på stor skjerm, og
// referanse.html og svev.css gir mål, farger og skrift. Klassene er de samme som i referansen, og stilen står i
// styles/svev.css under .svev.
//
// Menyen og toppen har én felles ferskenbakgrunn, men er to deler, så overskriften står i sidens <main>:
// Svevhode står foran <main>, med menyen fra resten av butikken (felles/hode.tsx) og toppkvisten, som henger ned i
// toppen. Svevtopp er det første i <main>, med sideblomstene, overskriften og knappen. Tegningene er pynt: tom
// alt-tekst, og stilarket slår av musehendelsene.
//
// Newsreader lastes bare her, fra filene i src/fonter (variabel, med opsz-aksen). Manrope er lastet i layouten.
const newsreader = localFont({
  src: [
    {
      path: "../../../fonter/newsreader.woff2",
      weight: "200 800",
      style: "normal",
    },
    {
      path: "../../../fonter/newsreader-italic.woff2",
      weight: "200 800",
      style: "italic",
    },
  ],
  variable: "--font-newsreader",
  display: "swap",
})

export function Svevhode() {
  const t = useTranslations("landing")
  return (
    <>
      <a className="hopplenke" href="#kapitler">
        {t("hopp")}
      </a>
      <div className="svev svevhode">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="svev__topp"
          src="/svev/topp.svg"
          alt=""
          width={449}
          height={184}
        />
        <Hode />
      </div>
    </>
  )
}

// Knappen ruller ned på samme side: til droppene (#dropp) når et dropp er åpent, og ellers til blomstene (#planter)
// (Marte 2026-12-29). Ingressen sier da at man kan bestille nå, ikke at man får beskjed. Knappen går gjennom
// next/link, så tilbakeknappen virker når man har gått videre derfra (se felles/historievakt.tsx).
export function Svevtopp({ apent }: { apent: boolean }) {
  const t = useTranslations("forside.topp")
  return (
    <section className={`svev ${newsreader.variable}`} aria-labelledby="tittel">
      <div className="svev__ramme">
        <div className="svev__tegninger" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="svev__venstre"
            src="/svev/venstre.svg"
            alt=""
            width={535}
            height={852}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="svev__hoyre"
            src="/svev/hoyre.svg"
            alt=""
            width={633}
            height={844}
          />
        </div>
        <div className="svev__innhold">
          <p className="svev__over">{t("over")}</p>
          <h1 className="svev__tittel" id="tittel">
            {t.rich("tittel", { k: (del) => <em>{del}</em> })}
          </h1>
          <p className="svev__intro">{t(apent ? "tekstApent" : "tekst")}</p>
          <Link className="svev__knapp" href={apent ? "#dropp" : "#planter"}>
            {t(apent ? "knappApent" : "knapp")}{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

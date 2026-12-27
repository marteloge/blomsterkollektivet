import Hode from "@modules/bk/felles/hode"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { KNAPPEHODER } from "./knappehoder"
import Velger, { Leser } from "./velger"

// TOPPEN på forsiden (/) og på siden for bønder (/for-bonder), fra design/runde13/anbefalt/index.html: tegningene,
// teksten i spalten mellom dem, velgeren over overskriften og én stor knapp. Blomstene faller ut når man ruller
// (landingskript.tsx). Klassene er de samme som i skissen og i blaatrykk.css.
//
// knapp: første kapittel på siden. Knappen ruller dit i stedet for å sende leseren til en annen side (Marte 2026-12-27).
// Den går gjennom next/link, så punktet i historikken er Nexts eget og tilbakeknappen virker når man har gått videre
// til en bonde (se felles/historievakt.tsx). Rullingen er scroll-behavior fra blaatrykk.css, rolig ved
// prefers-reduced-motion.

export default function Landingstopp({ les, knapp }: { les: Leser; knapp: string }) {
  const t = useTranslations("landing")
  return (
    <>
      <a className="hopplenke" href="#kapitler">
        {t("hopp")}
      </a>
      {/* Klassen .js på <html> slår på bevegelsene i stilarket. Den settes i app/(butikk)/layout.tsx. */}
      <div className="toppen" id="toppen">
        <div className="fast" id="fast">
          <div className="lag" aria-hidden="true">
            <div className="stykke venstre">
              <span className="blomst b-blad-1"></span>
              <span className="blomst b-kosmos"></span>
              <span className="blomst b-blad-2"></span>
              <span className="blomst b-knopp"></span>
              <span className="blomst b-skabiosa"></span>
            </div>
            <div className="stykke topp">
              <span className="blomst b-erteblomst"></span>
            </div>
            <div className="stykke hoyre">
              <span className="blomst b-revebjelle"></span>
              <span className="blomst b-valmue"></span>
              <span className="blomst b-kosmos-2"></span>
              <span className="blomst b-saks"></span>
            </div>
            {/* Vises bare på smale, høye skjermer, der feltet over de to stykkene ellers står tomt (se blaatrykk.css). */}
            <div className="stykke hoyt">
              <span className="blomst b-georgine-hode"></span>
              <span className="blomst b-ranunkel"></span>
              <span className="blomst b-tulipan"></span>
              <span className="blomst b-pion feltet"></span>
              <span className="blomst b-ranunkel-hode feltet"></span>
              <span className="blomst b-aster-hode svaert"></span>
            </div>
          </div>
          <Hode />
          <section className="midt" aria-labelledby="tittel">
            <div>
              <Velger les={les} />
              <h1 id="tittel">{t(`topp.${les}.tittel`)}</h1>
              <p>{t(`topp.${les}.tekst`)}</p>
              <div className="valg">
                <Link className="knapp stor" href={knapp}>
                  {les === "hage" && (
                    <span className="knapphoder" aria-hidden="true">
                      {/* Tre blomsterhoder som nikker. Klyngen under åpner seg fra de samme tre (knappehoder.ts). */}
                      {KNAPPEHODER.map((hode) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={hode.sort} src={hode.bilde} alt="" width={40} height={40} />
                      ))}
                    </span>
                  )}
                  {t(`topp.${les}.knapp`)}
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}

import Hode from "@modules/bk/felles/hode"
import { useTranslations } from "next-intl"
import Link from "next/link"
import Velger, { Leser } from "./velger"

// TOPPEN på forsiden (/) og på siden for bønder (/for-bonder), fra design/runde13/anbefalt/index.html: tegningene,
// teksten i spalten mellom dem, velgeren over overskriften og én stor knapp. Blomstene faller ut når man ruller
// (landingskript.tsx). Klassene er de samme som i skissen og i blaatrykk.css.
//
// apent: minst ett dropp kan bestilles nå. Da sier knappen for hagen «Se hva du kan bestille» og går rett til droppene.
// knapp: hvor knappen for bonden går (første kapittel på siden).

// Tre blomsterhoder som nikker i knappen for hagen. Frilagte hoder fra Scoop-serien (public/blaatrykk/hoder).
const HODER = ["lavender", "candy", "banana"]

export default function Landingstopp({ les, apent = false, knapp }: { les: Leser; apent?: boolean; knapp?: string }) {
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
          <Hode aktiv={les === "bonde" ? "forBonder" : undefined} />
          <section className="midt" aria-labelledby="tittel">
            <div>
              <Velger les={les} />
              <h1 id="tittel">{t(`topp.${les}.tittel`)}</h1>
              <p>{t(`topp.${les}.tekst`)}</p>
              <div className="valg">
                {les === "hage" ? (
                  <Link className="knapp stor" href={apent ? "/dropp#droppene" : "/dropp"}>
                    <span className="knapphoder" aria-hidden="true">
                      {HODER.map((hode) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={hode} src={`/blaatrykk/hoder/${hode}.webp`} alt="" width={40} height={40} />
                      ))}
                    </span>
                    {t(apent ? "topp.hage.knappApent" : "topp.hage.knapp")}
                  </Link>
                ) : (
                  <a className="knapp stor" href={knapp}>
                    {t("topp.bonde.knapp")}
                  </a>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}

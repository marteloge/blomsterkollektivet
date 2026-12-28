import { Slekt, Slektsart } from "@lib/bk/typer"
import { useFormatter, useTranslations } from "next-intl"
import { artsfakta } from "./fakta"
import { artsnavnMidt, somListe } from "./tekster"

// OM ARTENE, under blomstene på slektssiden: én blokk per art med omtalen, andre navn, faktaene, dyrkerådet og seriene.
// Teksten søkemotorene og skjermleserne trenger. id-en er artens adresse, så sortssiden og de strukturerte dataene kan
// lenke rett hit.

function Arten({ art }: { art: Slektsart }) {
  const t = useTranslations("bibliotek")
  const format = useFormatter()
  const fakta = artsfakta(t, format, art)
  // Bare seriene som har sorter, i den rekkefølgen arten har dem.
  const serier = art.serier.filter((serie) => art.sorter.some((sort) => sort.serie?.handle === serie.handle))
  return (
    <section className="omen" id={art.handle} aria-labelledby={`bib-art-${art.handle}`}>
      <h2 id={`bib-art-${art.handle}`}>{t("art.om", { art: artsnavnMidt(art) })}</h2>
      {!art.navn_latinsk && (
        <p className="arten">
          <i lang="la">{art.latinsk_navn}</i>
        </p>
      )}
      {art.omtale && <p>{art.omtale}</p>}
      {art.andre_navn.length > 0 && <p className="dus">{t("ogsaKalt", { navn: somListe(format, art.andre_navn) })}</p>}
      {fakta.length > 0 && (
        <dl className="fakta">
          {fakta.map(([navn, verdi]) => (
            <div key={navn}>
              <dt>{navn}</dt>
              <dd>{verdi}</dd>
            </div>
          ))}
        </dl>
      )}
      {art.dyrkerad && (
        <div className="dyrkerad">
          <h3>{t("dyrkerad")}</h3>
          <p>{art.dyrkerad}</p>
        </div>
      )}
      {serier.length > 0 && (
        <div className="serier">
          <h3>{t("art.serier")}</h3>
          <dl>
            {serier.map((serie) => (
              <div key={serie.handle}>
                <dt>{serie.navn}</dt>
                <dd>
                  {[serie.omtale, serie.foredler && t("art.foredletAv", { navn: serie.foredler })].filter(Boolean).join(" ") ||
                    t("antallSorter", { antall: art.sorter.filter((sort) => sort.serie?.handle === serie.handle).length })}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}

export default function OmArtene({ slekt }: { slekt: Slekt }) {
  const t = useTranslations("bibliotek")
  const format = useFormatter()
  return (
    <div className="bredde omarten">
      {(slekt.omtale || slekt.andre_navn.length > 0) && (
        <section className="omen omslekten" aria-labelledby="bib-omslekten">
          <h2 id="bib-omslekten">{t("slekt.om", { navn: slekt.navn })}</h2>
          {slekt.omtale && <p>{slekt.omtale}</p>}
          {slekt.andre_navn.length > 0 && <p className="dus">{t("ogsaKalt", { navn: somListe(format, slekt.andre_navn) })}</p>}
        </section>
      )}
      {slekt.arter.map((art) => (
        <Arten key={art.handle} art={art} />
      ))}
    </div>
  )
}

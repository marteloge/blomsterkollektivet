import { Slektsart, Slektssort } from "@lib/bk/typer"
import { useFormatter, useTranslations } from "next-intl"
import { artsfakta } from "./fakta"
import Sortkort from "./sortkort"
import { artsnavnMidt, Oversetter, somListe } from "./tekster"

type Gruppe = { handle: string; navn: string; under: string | null; sorter: Slektssort[] }

// Sortene gruppert etter serie, i rekkefølgen seriene har i arten. Sorter uten serie står til slutt.
// Har ingen sort en serie, er alle én gruppe under artens navn.
const grupper = (t: Oversetter, art: Slektsart): Gruppe[] => {
  const iSerier = art.serier
    .map((serie) => ({
      handle: serie.handle,
      navn: serie.navn,
      under: [serie.omtale, serie.foredler && t("art.foredletAv", { navn: serie.foredler })].filter(Boolean).join(" ") || null,
      sorter: art.sorter.filter((sort) => sort.serie?.handle === serie.handle),
    }))
    .filter((gruppe) => gruppe.sorter.length)
  const kjente = new Set(iSerier.map((gruppe) => gruppe.handle))
  const resten = art.sorter.filter((sort) => !sort.serie || !kjente.has(sort.serie.handle))
  if (!resten.length) {
    return iSerier
  }
  return [
    ...iSerier,
    {
      handle: "",
      navn: iSerier.length ? t("art.andreSorter") : t("art.sorterAv", { art: artsnavnMidt(art) }),
      under: null,
      sorter: resten,
    },
  ]
}

// En art på slektssiden: navnene, omtalen, faktaene, dyrkerådet og alle sortene. id-en er artens adresse,
// så sortssiden og de strukturerte dataene kan lenke rett hit.
export default function Artsavsnitt({ art, slekt }: { art: Slektsart; slekt: string }) {
  const t = useTranslations("bibliotek")
  const format = useFormatter()
  const fakta = artsfakta(t, format, art)
  return (
    <section className="bib-art" id={art.handle} aria-labelledby={`bib-art-${art.handle}`}>
      <div className="bib-artinn">
        <div>
          <h2 id={`bib-art-${art.handle}`}>{art.navn ?? <i lang="la">{art.latinsk_navn}</i>}</h2>
          {art.navn && (
            <p className="bib-arten">
              <i lang="la">{art.latinsk_navn}</i>
            </p>
          )}
          {art.andre_navn.length > 0 && <p className="bib-andre">{t("ogsaKalt", { navn: somListe(format, art.andre_navn) })}</p>}
          {art.omtale && <p className="bib-omtale">{art.omtale}</p>}
          {art.dyrkerad && (
            <div className="bib-dyrkerad">
              <h3>{t("dyrkerad")}</h3>
              <p>{art.dyrkerad}</p>
            </div>
          )}
        </div>
        {fakta.length > 0 && (
          <dl className="fakta bib-fakta">
            {fakta.map(([navn, verdi]) => (
              <div key={navn}>
                <dt>{navn}</dt>
                <dd>{verdi}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {grupper(t, art).map((gruppe) => (
        <div className="bib-gruppesorter" key={gruppe.handle}>
          <h3>{gruppe.navn}</h3>
          {gruppe.under && <p className="under">{gruppe.under}</p>}
          <ul className="sortliste bib-liste">
            {gruppe.sorter.map((sort) => (
              <Sortkort key={sort.handle} sort={sort} slekt={slekt} overskrift="h4" medSerie={false} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

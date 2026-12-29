"use client"

import { Dropp } from "@lib/bk/typer"
import { fargetekst } from "@modules/bk/bibliotek/tekster"
import { stor } from "@modules/bk/felles/format"
import { useFormatter, useTranslations } from "next-intl"
import { Antall } from "./bruk-brett"
import { bondeVed, FAA, fellesEnhet, hoderI, rabattekst, useDroppTekst, velgPakke, velgSort } from "./vare"
import Velg from "./velg"

type Props = {
  dropp: Dropp
  antall: Antall
  aapent: boolean
  // Sluttsalget: overskriften blir «Det som er igjen», og hver sort viser hvor mange som er igjen.
  slutt?: boolean
  endre: (vare_id: string, antall: number) => void
  // Åpner boksen med mer informasjon: «s:<id>» for en sort, «p:<id>» for en pakke.
  apne: (hva: string) => void
}

// HYLLENE: de ferdige pakkene øverst, enkeltsortene under. Navnet på kortet er en knapp som åpner mer informasjon,
// og hele kortet over «Legg til» kan trykkes.
export default function Hyller({ dropp, antall, aapent, slutt = false, endre, apne }: Props) {
  const tekst = useDroppTekst()
  const tb = useTranslations("bibliotek")
  const format = useFormatter()
  const { t } = tekst
  // Salgsenheten står her når alle sortene har den samme. Ellers står den i knappen på hvert kort («Legg til 3»).
  const enhet = fellesEnhet(dropp) ?? 1
  const omSalg = [
    enhet > 1 ? t("hyller.selges", { enhet }) : "",
    dropp.rabattrinn.length ? `${stor(rabattekst(tekst, dropp))}.` : "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div className="bredde butikk">
      <div className="hyller">
        {dropp.pakker.length > 0 && (
          <section id="pakker">
            <h2>{t("hyller.ferdigePakker")}</h2>
            <p className="under">{t("hyller.ferdigePakkerUnder")}</p>
            <ul className="pakkeliste" id="pakkeliste">
              {dropp.pakker.map((pakke) => (
                <li className="pakke" key={pakke.id}>
                  <div className="vifte">
                    {[...new Set(hoderI(dropp, pakke))].slice(0, 5).map(
                      (sort) =>
                        sort.portrett && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={sort.id} src={sort.portrett.url} alt="" loading="lazy" />
                        )
                    )}
                  </div>
                  <p className="serie">{t("antall.plugger", { antall: pakke.plugger })}</p>
                  <h3>
                    <button type="button" className="apne" onClick={() => apne(`p:${pakke.id}`)}>
                      {pakke.navn}
                    </button>
                  </h3>
                  <p className="om">{pakke.tekst}</p>
                  {aapent && <Velg {...velgPakke(tekst, pakke, antall[pakke.id] ?? 0)} endre={(n) => endre(pakke.id, n)} />}
                </li>
              ))}
            </ul>
          </section>
        )}
        <section id="sorter">
          <h2>{slutt ? t("sluttsalg.igjenTittel") : dropp.pakker.length ? t("hyller.velgSelv") : t("hyller.sortene")}</h2>
          {omSalg && (
            <p className="under" id="omsalg">
              {omSalg}
            </p>
          )}
          <ul className="sortliste" id="sortliste">
            {dropp.sorter.map((sort) => {
              const bilde = sort.stilker ?? sort.portrett
              // Har droppet flere bønder, står bonden som eier pluggene, ved sorten.
              const fra = bondeVed(dropp, sort)
              return (
                <li className="sort" key={sort.id}>
                  <div className="bilde">
                    {bilde && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={bilde.url}
                        alt={sort.stilker ? t("hyller.stilker", { navn: sort.fullt_navn }) : sort.fullt_navn}
                        loading="lazy"
                      />
                    )}
                    {slutt ? (
                      // «Bare 3 igjen» når det er to salgsenheter eller færre igjen av sorten.
                      <span className={`faa slutt${sort.igjen <= sort.enhet * 2 ? " lite" : ""}`}>
                        {sort.igjen < sort.enhet
                          ? t("hyller.utsolgt")
                          : sort.igjen <= sort.enhet * 2
                            ? t("sluttsalg.bareIgjen", { antall: sort.igjen })
                            : t("sluttsalg.igjen", { antall: sort.igjen })}
                      </span>
                    ) : (
                      aapent &&
                      sort.igjen <= FAA && (
                        <span className="faa">{sort.igjen >= sort.enhet ? t("hyller.faaIgjen", { antall: sort.igjen }) : t("hyller.utsolgt")}</span>
                      )
                    )}
                  </div>
                  <p className="serie">{[sort.serie, fra && t("hyller.fra", { merke: fra })].filter(Boolean).join(" · ")}</p>
                  <h3>
                    <button type="button" className="apne" onClick={() => apne(`s:${sort.id}`)}>
                      {sort.navn}
                    </button>
                  </h3>
                  <p className="om">
                    {fargetekst(tb, format, sort)}
                    {sort.pluggstorrelse && ` · ${sort.pluggstorrelse}`}
                    {!sort.med_i_rabatt && dropp.rabattrinn.length > 0 && ` · ${t("hyller.utenRabatt")}`}
                  </p>
                  {aapent && <Velg {...velgSort(tekst, dropp, sort, antall[sort.id] ?? 0)} endre={(n) => endre(sort.id, n)} />}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}

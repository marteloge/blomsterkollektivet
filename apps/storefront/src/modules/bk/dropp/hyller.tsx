"use client"

import { Dropp } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import { Antall } from "./bruk-brett"
import { FAA, hoderI, rabattekst, useDroppTekst, velgPakke, velgSort } from "./vare"
import Velg from "./velg"

type Props = {
  dropp: Dropp
  antall: Antall
  aapent: boolean
  endre: (vare_id: string, antall: number) => void
  // Åpner boksen med mer informasjon: «s:<id>» for en sort, «p:<id>» for en pakke.
  apne: (hva: string) => void
}

// HYLLENE: de ferdige pakkene øverst, enkeltsortene under. Navnet på kortet er en knapp som åpner mer informasjon,
// og hele kortet over «Legg til» kan trykkes.
export default function Hyller({ dropp, antall, aapent, endre, apne }: Props) {
  const tekst = useDroppTekst()
  const { t } = tekst
  const omSalg = [
    dropp.enhet > 1 ? t("hyller.selges", { enhet: dropp.enhet }) : "",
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
          <h2>{dropp.pakker.length ? t("hyller.velgSelv") : t("hyller.sortene")}</h2>
          {omSalg && (
            <p className="under" id="omsalg">
              {omSalg}
            </p>
          )}
          <ul className="sortliste" id="sortliste">
            {dropp.sorter.map((sort) => {
              const bilde = sort.stilker ?? sort.portrett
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
                    {aapent && sort.igjen <= FAA && (
                      <span className="faa">{sort.igjen >= dropp.enhet ? t("hyller.faaIgjen", { antall: sort.igjen }) : t("hyller.utsolgt")}</span>
                    )}
                  </div>
                  <p className="serie">{sort.serie}</p>
                  <h3>
                    <button type="button" className="apne" onClick={() => apne(`s:${sort.id}`)}>
                      {sort.navn}
                    </button>
                  </h3>
                  <p className="om">
                    {stor(sort.farge ?? "")}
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

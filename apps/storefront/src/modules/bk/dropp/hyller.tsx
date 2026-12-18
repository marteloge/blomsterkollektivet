"use client"

import { Dropp } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import { Antall } from "./bruk-brett"
import { FAA, hoderI, rabattekst, velgPakke, velgSort } from "./vare"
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
  const omSalg = [
    dropp.enhet > 1 ? `Selges ${dropp.enhet} og ${dropp.enhet} av samme sort.` : "",
    dropp.rabattrinn.length ? `${stor(rabattekst(dropp))}.` : "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div className="bredde butikk">
      <div className="hyller">
        {dropp.pakker.length > 0 && (
          <section id="pakker">
            <h2>Ferdige pakker</h2>
            <p className="under">Utvalg bonden har satt sammen. Du kan legge til samme pakke flere ganger.</p>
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
                  <p className="serie">{pakke.plugger} plugger</p>
                  <h3>
                    <button type="button" className="apne" onClick={() => apne(`p:${pakke.id}`)}>
                      {pakke.navn}
                    </button>
                  </h3>
                  <p className="om">{pakke.tekst}</p>
                  {aapent && <Velg {...velgPakke(pakke, antall[pakke.id] ?? 0)} endre={(n) => endre(pakke.id, n)} />}
                </li>
              ))}
            </ul>
          </section>
        )}
        <section id="sorter">
          <h2>{dropp.pakker.length ? "Velg sortene selv" : "Sortene"}</h2>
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
                        alt={sort.stilker ? `Tre stilker av ${sort.fullt_navn}` : sort.fullt_navn}
                        loading="lazy"
                      />
                    )}
                    {aapent && sort.igjen <= FAA && (
                      <span className="faa">{sort.igjen >= dropp.enhet ? `Få igjen: ${sort.igjen}` : "Utsolgt"}</span>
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
                    {!sort.med_i_rabatt && dropp.rabattrinn.length > 0 && " · uten rabatt"}
                  </p>
                  {aapent && <Velg {...velgSort(dropp, sort, antall[sort.id] ?? 0)} endre={(n) => endre(sort.id, n)} />}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}

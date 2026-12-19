"use client"

import { Bilde, Dropp, Droppsort } from "@lib/bk/typer"
import { kr, stor } from "@modules/bk/felles/format"
import Link from "next/link"
import { useEffect, useRef } from "react"
import { Antall } from "./bruk-brett"
import { FAA, hoderI, velgPakke, velgSort } from "./vare"
import Velg from "./velg"

type Props = {
  dropp: Dropp
  antall: Antall
  aapent: boolean
  // Pluggene som er med i rabatten, slik brettet ser ut nå.
  teller: number
  // «s:<id>», «p:<id>» eller null når boksen er lukket.
  apen: string | null
  lukk: () => void
  endre: (vare_id: string, antall: number) => void
}

// Hvem som har tatt bildet, og om det er laget med KI. Skal alltid stå ved bildet.
export function Bildemerke({ bilde }: { bilde: Bilde | null }) {
  const tekst = [bilde?.kreditering && `Foto: ${bilde.kreditering}`, bilde?.ki_generert && "Laget med KI"].filter(Boolean)
  return tekst.length ? <p className="bildemerke">{tekst.join(" · ")}</p> : null
}

// Stigen viser prisen per plugg for sorten på hvert trinn. Trinnet man står på med det som ligger på brettet, er merket.
function Stige({ dropp, sort, teller }: { dropp: Dropp; sort: Droppsort; teller: number }) {
  if (!dropp.rabattrinn.length) {
    return null
  }
  if (!sort.med_i_rabatt) {
    return <p className="stigenote alene">Denne sorten er ikke med i rabatten.</p>
  }
  const rader = [{ fra: dropp.enhet, prosent: 0 }, ...dropp.rabattrinn]
  return (
    <>
      <table className="stige">
        <caption>Jo flere plugger på brettet, jo lavere pris</caption>
        <tbody>
          {rader.map((rad, i) => {
            const til = rader[i + 1]?.fra
            return (
              <tr key={rad.fra} className={teller >= rad.fra && (!til || teller < til) ? "her" : undefined}>
                <th scope="row">{til ? `${rad.fra}–${til - 1} plugger` : `${rad.fra} eller flere`}</th>
                <td>{kr(Math.round(sort.pris * (100 - rad.prosent)) / 100)} per plugg</td>
                <td>{rad.prosent > 0 && <em className="pst">−{rad.prosent} %</em>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="stigenote">Alle sortene du velger selv, telles sammen. Pakker har fast pris.</p>
    </>
  )
}

// MER INFORMASJON om en pakke eller en sort. Åpnes når man trykker på kortet.
export default function Merboks({ dropp, antall, aapent, teller, apen, lukk, endre }: Props) {
  const boks = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (apen && !boks.current?.open) {
      boks.current?.showModal()
    } else if (!apen && boks.current?.open) {
      boks.current.close()
    }
  }, [apen])

  const [type, id] = apen?.split(":") ?? []
  const sort = type === "s" ? dropp.sorter.find((s) => s.id === id) : undefined
  const pakke = type === "p" ? dropp.pakker.find((p) => p.id === id) : undefined

  return (
    // Et trykk utenfor boksen lukker den, og krysset. Escape lukker den av seg selv.
    <dialog
      className="merboks"
      id="mer"
      aria-labelledby="mertittel"
      ref={boks}
      onClose={lukk}
      onClick={(e) => e.target === boks.current && lukk()}
    >
      {(sort || pakke) && (
        <button type="button" className="lukk" aria-label="Lukk" onClick={lukk}>
          ×
        </button>
      )}
      {sort && (
        <div className="merinn">
          <div className="merbilde">
            {(sort.stilker ?? sort.portrett) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={(sort.stilker ?? sort.portrett)!.url}
                alt={sort.stilker ? `Tre stilker av ${sort.fullt_navn}` : sort.fullt_navn}
              />
            )}
            <Bildemerke bilde={sort.stilker ?? sort.portrett} />
          </div>
          <div>
            <p className="serie">{sort.serie}</p>
            <h2 id="mertittel">{sort.navn}</h2>
            <p className="om">{[sort.farge && `${stor(sort.farge)}.`, sort.serieomtale].filter(Boolean).join(" ")}</p>
            <dl className="fakta">
              {dropp.enhet > 1 && (
                <div>
                  <dt>Selges</dt>
                  <dd>
                    {dropp.enhet} og {dropp.enhet} av samme sort
                  </dd>
                </div>
              )}
              <div>
                <dt>Sendes</dt>
                <dd>{dropp.sendes}</dd>
              </div>
              {aapent && sort.igjen <= FAA && (
                <div>
                  <dt>Igjen</dt>
                  <dd>{sort.igjen} plugger</dd>
                </div>
              )}
            </dl>
            <div className="stigeplass">
              <Stige dropp={dropp} sort={sort} teller={teller} />
            </div>
            <p className="merlenke">
              <Link className="lenke" href={`/blomst/${sort.art.slekt.handle}/${sort.sort}`}>
                Les mer om sorten
              </Link>
            </p>
            {aapent && <Velg {...velgSort(dropp, sort, antall[sort.id] ?? 0)} endre={(n) => endre(sort.id, n)} />}
          </div>
        </div>
      )}
      {pakke && (
        <div className="merinn">
          <div className="merbilde hoder">
            {hoderI(dropp, pakke).map(
              (s, i) =>
                s.portrett && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={s.portrett.url} alt="" />
                )
            )}
          </div>
          <div>
            <p className="serie">Ferdig pakke · {pakke.plugger} plugger</p>
            <h2 id="mertittel">{pakke.navn}</h2>
            <p className="om">{pakke.tekst}</p>
            <h3>I pakken</h3>
            <ul className="ipakken">
              {pakke.innhold.map((linje) => {
                const s = dropp.sorter.find((sort) => sort.id === linje.vare_id)
                return (
                  s && (
                    <li key={s.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {s.portrett && <img src={s.portrett.url} alt="" />}
                      <span>
                        {linje.antall} × {s.fullt_navn}
                      </span>
                    </li>
                  )
                )
              })}
            </ul>
            <dl className="fakta">
              <div>
                <dt>Pris</dt>
                <dd>{kr(pakke.pris)} per pakke</dd>
              </div>
              {dropp.rabattrinn.length > 0 && (
                <div>
                  <dt>Rabatt</dt>
                  <dd>Fast pris, ikke med i rabatten</dd>
                </div>
              )}
              <div>
                <dt>Sendes</dt>
                <dd>{dropp.sendes}</dd>
              </div>
            </dl>
            {aapent && <Velg {...velgPakke(pakke, antall[pakke.id] ?? 0)} endre={(n) => endre(pakke.id, n)} />}
          </div>
        </div>
      )}
    </dialog>
  )
}

"use client"

import { Bilde, Dropp, Droppsort } from "@lib/bk/typer"
import { fargetekst } from "@modules/bk/bibliotek/tekster"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { useEffect, useRef } from "react"
import { Antall } from "./bruk-brett"
import { bondeVed, DroppTekst, FAA, hoderI, sortlinjenavn, useDroppTekst, velgPakke, velgSort } from "./vare"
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
  const t = useTranslations("dropp")
  const tekst = [
    bilde?.kreditering && t("merboks.foto", { navn: bilde.kreditering }),
    bilde?.ki_generert && t("merboks.lagetMedKi"),
  ].filter(Boolean)
  return tekst.length ? <p className="bildemerke">{tekst.join(" · ")}</p> : null
}

// Stigen viser prisen per plugg for sorten på hvert trinn. Trinnet man står på med det som ligger på brettet, er merket.
function Stige({ dropp, sort, teller, tekst }: { dropp: Dropp; sort: Droppsort; teller: number; tekst: DroppTekst }) {
  const { t, kr } = tekst
  if (!dropp.rabattrinn.length) {
    return null
  }
  if (!sort.med_i_rabatt) {
    return <p className="stigenote alene">{t("merboks.ikkeIRabatt")}</p>
  }
  const rader = [{ fra: dropp.enhet, prosent: 0 }, ...dropp.rabattrinn]
  return (
    <>
      <table className="stige">
        <caption>{t("merboks.stigeTittel")}</caption>
        <tbody>
          {rader.map((rad, i) => {
            const til = rader[i + 1]?.fra
            return (
              <tr key={rad.fra} className={teller >= rad.fra && (!til || teller < til) ? "her" : undefined}>
                <th scope="row">
                  {til ? t("merboks.stigeRad", { fra: rad.fra, til: til - 1 }) : t("merboks.stigeFra", { fra: rad.fra })}
                </th>
                <td>{t("merboks.perPlugg", { pris: kr(Math.round(sort.pris * (100 - rad.prosent)) / 100) })}</td>
                <td>
                  {rad.prosent > 0 && <em className="pst">{t("antall.minusProsent", { prosent: rad.prosent })}</em>}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="stigenote">{t("merboks.stigenote")}</p>
    </>
  )
}

// MER INFORMASJON om en pakke eller en sort. Åpnes når man trykker på kortet.
export default function Merboks({ dropp, antall, aapent, teller, apen, lukk, endre }: Props) {
  const tekst = useDroppTekst()
  const tb = useTranslations("bibliotek")
  const format = useFormatter()
  const { t, kr } = tekst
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
  const farge = sort && fargetekst(tb, format, sort)
  // Har droppet flere bønder, står bonden som eier pluggene, ved sorten.
  const fra = sort && bondeVed(dropp, sort)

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
        <button type="button" className="lukk" aria-label={t("merboks.lukk")} onClick={lukk}>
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
                alt={sort.stilker ? t("hyller.stilker", { navn: sort.fullt_navn }) : sort.fullt_navn}
              />
            )}
            <Bildemerke bilde={sort.stilker ?? sort.portrett} />
          </div>
          <div>
            <p className="serie">{[sort.serie, fra && t("hyller.fra", { merke: fra })].filter(Boolean).join(" · ")}</p>
            <h2 id="mertittel">{sort.navn}</h2>
            <p className="om">{[farge && `${farge}.`, sort.serieomtale].filter(Boolean).join(" ")}</p>
            <dl className="fakta">
              {sort.pluggstorrelse && (
                <div>
                  <dt>{t("merboks.pluggstorrelse")}</dt>
                  <dd>{sort.pluggstorrelse}</dd>
                </div>
              )}
              {dropp.enhet > 1 && (
                <div>
                  <dt>{t("merboks.selges")}</dt>
                  <dd>{t("merboks.selgesVerdi", { enhet: dropp.enhet })}</dd>
                </div>
              )}
              <div>
                <dt>{t("merboks.sendes")}</dt>
                <dd>{dropp.sendes}</dd>
              </div>
              {aapent && sort.igjen <= FAA && (
                <div>
                  <dt>{t("merboks.igjen")}</dt>
                  <dd>{t("antall.plugger", { antall: sort.igjen })}</dd>
                </div>
              )}
            </dl>
            <div className="stigeplass">
              <Stige dropp={dropp} sort={sort} teller={teller} tekst={tekst} />
            </div>
            <p className="merlenke">
              <Link className="lenke" href={`/blomst/${sort.art.slekt.handle}/${sort.sort}`}>
                {t("merboks.lesMer")}
              </Link>
            </p>
            {aapent && <Velg {...velgSort(tekst, dropp, sort, antall[sort.id] ?? 0)} endre={(n) => endre(sort.id, n)} />}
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
            <p className="serie">{t("merboks.ferdigPakke", { antall: pakke.plugger })}</p>
            <h2 id="mertittel">{pakke.navn}</h2>
            <p className="om">{pakke.tekst}</p>
            <h3>{t("merboks.iPakken")}</h3>
            <ul className="ipakken">
              {pakke.innhold.map((linje) => {
                const s = dropp.sorter.find((sort) => sort.id === linje.vare_id)
                return (
                  s && (
                    <li key={s.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {s.portrett && <img src={s.portrett.url} alt="" />}
                      <span>
                        {linje.antall} × {sortlinjenavn(dropp, s)}
                      </span>
                    </li>
                  )
                )
              })}
            </ul>
            <dl className="fakta">
              <div>
                <dt>{t("merboks.pris")}</dt>
                <dd>{t("merboks.perPakke", { pris: kr(pakke.pris) })}</dd>
              </div>
              {dropp.rabattrinn.length > 0 && (
                <div>
                  <dt>{t("merboks.rabatt")}</dt>
                  <dd>{t("merboks.fastPris")}</dd>
                </div>
              )}
              <div>
                <dt>{t("merboks.sendes")}</dt>
                <dd>{dropp.sendes}</dd>
              </div>
            </dl>
            {aapent && <Velg {...velgPakke(tekst, pakke, antall[pakke.id] ?? 0)} endre={(n) => endre(pakke.id, n)} />}
          </div>
        </div>
      )}
    </dialog>
  )
}

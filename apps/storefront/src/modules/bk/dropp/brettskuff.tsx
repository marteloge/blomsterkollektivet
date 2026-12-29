"use client"

import { kasseadresse } from "@lib/bk/nettsted"
import { Brett, Dropp, Droppsort } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { ReactNode, useEffect, useRef, useState } from "react"
import { Antall } from "./bruk-brett"
import Rabattkodefelt from "./rabattkode"
import { DroppTekst, hoderI, maksAv, sortlinjenavn, useDroppTekst } from "./vare"

export type Nivaa = "lukket" | "vanlig" | "full"
export type Plass = "hoyre" | "bunn"

type Props = {
  dropp: Dropp
  antall: Antall
  brett: Brett | null
  venter: boolean
  nivaa: Nivaa
  plass: Plass
  smal: boolean
  settNivaa: (nivaa: Nivaa) => void
  byttPlass: () => void
  endre: (vare_id: string, antall: number) => void
  // Om en rute som kommer til, skal sprette inn. Ikke når rutene bare tegnes på nytt etter «Mindre».
  sprett: boolean
  // Økes hver gang noe legges til mens skuffen er lukket. Da dulter fliken.
  dult: number
  // Rabattkoden fra bondens lenke, som legges på når brettet har plugger (rabattkode.tsx).
  lenke: string | null
  nytt: (brett: Brett) => void
  glemLenke: () => void
}

// «12 plugger og 2 pakker»
const hvaTekst = ({ t, format }: DroppTekst, plugger: number, pakker: number) =>
  format.list(
    [plugger && t("antall.plugger", { antall: plugger }), pakker && t("antall.pakker", { antall: pakker })].filter(
      (del): del is string => !!del
    )
  )

// Én rute på brettet: blomsterhodet til sorten, med antall plugger i et lite tall. En ny rute spretter inn,
// og tallet spretter når antallet endres. Uten tall er ruten én plugg (når hele brettet vises stort).
function Hull({ sort, n, ny = false }: { sort: Droppsort; n?: number; ny?: boolean }) {
  // Om ruten var ny da den kom, og om tallet er endret siden. Begge blir stående, så bevegelsen ikke brytes av
  // at skuffen tegnes på nytt.
  const t = useTranslations("dropp")
  const [varNy] = useState(ny)
  const [sett, setSett] = useState({ n, endret: false })
  if (sett.n !== n) {
    setSett({ n, endret: true })
  }
  return (
    <span
      className={`hull fylt${varNy ? " ny" : ""}${sett.endret ? " endret" : ""}`}
      title={n ? `${sort.fullt_navn}: ${t("antall.plugger", { antall: n })}` : sort.fullt_navn}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {sort.portrett && <img src={sort.portrett.url} alt="" />}
      {n !== undefined && <b key={n}>{n}</b>}
    </span>
  )
}

function Linjevelg(props: { tekst: string; hva: string; maks: boolean; endre: (d: number) => void }) {
  const t = useTranslations("dropp")
  return (
    <span className="linjevelg">
      <button type="button" aria-label={t("velg.farre", { hva: props.hva })} onClick={() => props.endre(-1)}>
        −
      </button>
      <span>{props.tekst}</span>
      <button type="button" aria-label={t("velg.flere", { hva: props.hva })} disabled={props.maks} onClick={() => props.endre(1)}>
        +
      </button>
    </span>
  )
}

// BRETTET er en skuff som sitter fast i høyre kant av vinduet eller langs bunnen, og ligger over siden. Tre nivåer:
//   lukket: bare en flik i kanten med antall og sum, så hyllene har hele bredden.
//   vanlig: skuffen er ute, med en rute per sort, linjene og summen.
//   full:   skuffen er bred, med alle pluggene store, én rute per plugg.
// På mobil er fliken byttet ut med linjen nederst på skjermen, og skuffen dekker hele skjermen.
export default function Brettskuff(props: Props) {
  const { dropp, antall, brett, venter, nivaa, plass, smal, settNivaa, endre, sprett } = props
  const tekst = useDroppTekst()
  const { t, kr, format } = tekst
  const skuff = useRef<HTMLElement>(null)
  const flik = useRef<HTMLButtonElement>(null)
  const linje = useRef<HTMLButtonElement>(null)
  const skjul = useRef<HTMLButtonElement>(null)

  // Fokus følger med: til «Skjul» når kunden åpner skuffen fra fliken, og tilbake til fliken når skuffen lukkes.
  // Glir skuffen ut av seg selv fordi noe ble lagt til, blir fokus stående på knappen kunden trykket.
  const apnetHer = useRef(false)
  const forrige = useRef(nivaa)
  useEffect(() => {
    const fra = forrige.current
    forrige.current = nivaa
    if (fra !== "lukket" && nivaa === "lukket") {
      ;(smal ? linje : flik).current?.focus()
    } else if (fra === "lukket" && nivaa !== "lukket" && apnetHer.current) {
      skjul.current?.focus()
    }
    apnetHer.current = false
  }, [nivaa, smal])
  const apne = () => {
    apnetHer.current = true
    settNivaa("vanlig")
  }

  const enkle = dropp.sorter.filter((sort) => antall[sort.id])
  const mine = dropp.pakker.filter((pakke) => antall[pakke.id])
  const noe = enkle.length + mine.length > 0
  const full = nivaa === "full"

  // Summen og rabatten er det Medusa har regnet ut. Mens en endring er underveis, står forrige svar dempet.
  const regnet = brett?.linjer.length ? brett : null
  const hva = regnet ? stor(hvaTekst(tekst, regnet.plugger, regnet.pakker)) : ""
  const rabatt = regnet?.rabatt
  const utenfor = !!regnet && (regnet.plugger > regnet.rabatt.teller || regnet.pakker > 0)
  const kort = noe ? (regnet ? `${hva} · ${kr(regnet.a_betale)}` : t("brett.regnerUt")) : t("brett.tomt")

  // Stripen langs bunnen blir høyere når rutene brytes til flere rader. Siden trenger høyden for å gi luft nederst.
  useEffect(() => {
    const rot = document.documentElement
    const maaler = new ResizeObserver(([{ target }]) =>
      rot.style.setProperty("--bretthoyde", `${(target as HTMLElement).offsetHeight}px`)
    )
    maaler.observe(skuff.current!)
    return () => {
      maaler.disconnect()
      rot.style.removeProperty("--bretthoyde")
    }
  }, [])

  const pakkenavn = (navn: string, n: number): ReactNode => (
    <p className="pakkenavn">{t("brett.pakkenavn", { navn, antall: n })}</p>
  )
  const sortMed = (vare_id: string) => dropp.sorter.find((sort) => sort.id === vare_id)

  return (
    <>
      {/* Nøkkelen bytter ut fliken når den skal dulte, så bevegelsen starter på nytt. */}
      <button
        key={props.dult}
        type="button"
        className={`brettflik${props.dult ? " dult" : ""}`}
        id="brettflik"
        aria-controls="brett"
        aria-expanded={nivaa !== "lukket"}
        ref={flik}
        onClick={apne}
      >
        <b>{t("brett.tittel")}</b>
        <span>{kort}</span>
      </button>
      <button
        type="button"
        className="bunnlinje"
        id="bunnlinje"
        aria-controls="brett"
        aria-expanded={nivaa !== "lukket"}
        hidden={!noe}
        ref={linje}
        onClick={apne}
      >
        <span>
          {regnet ? (
            <>
              {hva} · <b>{kr(regnet.a_betale)}</b>
            </>
          ) : (
            kort
          )}
        </span>
        <span className="se">{t("brett.seBrettet")}</span>
      </button>
      <div className="brettslor" id="brettslor" onClick={() => settNivaa("vanlig")} />
      <aside className="brett" id="brett" aria-labelledby="bretttittel" ref={skuff}>
        <div className="bretthode">
          <h2 id="bretttittel">{t("brett.tittel")}</h2>
          <div className="brettvalg">
            <button type="button" id="brettstort" onClick={() => settNivaa(full ? "vanlig" : "full")}>
              {full ? t("brett.mindre") : t("brett.seStort")}
            </button>
            {/* Ikonet viser hvor skuffen havner: en ramme med en fylt stripe nederst eller til høyre. */}
            <button
              type="button"
              className="ikon"
              id="brettplass"
              aria-label={plass === "hoyre" ? t("brett.flyttBunn") : t("brett.flyttHoyre")}
              title={plass === "hoyre" ? t("brett.flyttBunn") : t("brett.flyttHoyre")}
              onClick={props.byttPlass}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <rect x="2.5" y="3.5" width="15" height="13" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                {plass === "hoyre" ? (
                  <rect x="2.5" y="11" width="15" height="5.5" rx="2" fill="currentColor" />
                ) : (
                  <rect x="11" y="3.5" width="6.5" height="13" rx="2" fill="currentColor" />
                )}
              </svg>
            </button>
            <button type="button" id="brettskjul" ref={skjul} onClick={() => settNivaa("lukket")}>
              {smal ? t("brett.lukk") : t("brett.skjul")}
            </button>
          </div>
        </div>
        {/* Alt i skuffen ruller sammen. Det som skal betales, dyttet og knappen står fast nederst. */}
        <div className="brettkropp">
          <p className="tomt" id="tomt" hidden={noe}>
            {t("brett.tomtTekst")}
          </p>
          {/* Rutene er pynt: det samme står som tekst i linjene. */}
          <div className="brettruter" aria-hidden="true">
            <div className="rute" id="rute" hidden={!enkle.length && mine.length > 0}>
              {full
                ? enkle.flatMap((sort) =>
                    Array.from({ length: antall[sort.id] }, (_, i) => <Hull key={`${sort.id}:${i}`} sort={sort} />)
                  )
                : [
                    ...enkle.map((sort) => <Hull key={sort.id} sort={sort} n={antall[sort.id]} ny={sprett} />),
                    ...Array.from({ length: Math.max(6, Math.ceil(enkle.length / 6) * 6) - enkle.length }, (_, i) => (
                      <span className="hull" key={`tom:${i}`} />
                    )),
                  ]}
            </div>
            <div id="pakkerute">
              {mine.map((pakke) => (
                <div className="pakkegruppe" key={pakke.id}>
                  {pakkenavn(pakke.navn, antall[pakke.id])}
                  <div className="rute">
                    {full
                      ? hoderI(dropp, pakke, antall[pakke.id]).map((sort, i) => <Hull key={i} sort={sort} />)
                      : pakke.innhold.map((linje) => {
                          const sort = sortMed(linje.vare_id)
                          const n = linje.antall * antall[pakke.id]
                          return sort && <Hull key={linje.vare_id} sort={sort} n={n} ny={sprett} />
                        })}
                  </div>
                  {full && (
                    <p className="rutetekst">
                      {pakke.innhold
                        .flatMap((linje) => {
                          const sort = sortMed(linje.vare_id)
                          return sort ? [`${linje.antall * antall[pakke.id]} ${sortlinjenavn(dropp, sort)}`] : []
                        })
                        .join(" · ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="brettside">
            {/* Linjene. Antallet kan endres her også, med minus og pluss, og krysset tar bort hele linjen. */}
            <ul className="linjer" id="linjer">
              {mine.map((pakke) => (
                <li key={pakke.id}>
                  <span>
                    <b>{pakke.navn}</b>
                    <Linjevelg
                      tekst={t("antall.pakker", { antall: antall[pakke.id] })}
                      hva={t("velg.avPakken", { navn: pakke.navn })}
                      maks={antall[pakke.id] >= pakke.igjen}
                      endre={(d) => endre(pakke.id, antall[pakke.id] + d)}
                    />
                    <small>{t("antall.plugger", { antall: antall[pakke.id] * pakke.plugger })}</small>
                  </span>
                  <span className="belop">{kr(antall[pakke.id] * pakke.pris)}</span>
                  <button
                    type="button"
                    className="fjern"
                    aria-label={t("brett.fjernPakke", { navn: pakke.navn })}
                    onClick={() => endre(pakke.id, 0)}
                  >
                    ×
                  </button>
                </li>
              ))}
              {enkle.map((sort) => (
                <li key={sort.id}>
                  <span>
                    <b>{sortlinjenavn(dropp, sort)}</b>
                    <Linjevelg
                      tekst={t("antall.plugger", { antall: antall[sort.id] })}
                      hva={sortlinjenavn(dropp, sort)}
                      maks={antall[sort.id] >= maksAv(dropp, sort)}
                      endre={(d) => endre(sort.id, antall[sort.id] + d * dropp.enhet)}
                    />
                    {!sort.med_i_rabatt && dropp.rabattrinn.length > 0 && <small>{t("brett.utenRabatt")}</small>}
                  </span>
                  <span className="belop">{kr(antall[sort.id] * sort.pris)}</span>
                  <button
                    type="button"
                    className="fjern"
                    aria-label={t("brett.fjern", { navn: sortlinjenavn(dropp, sort) })}
                    onClick={() => endre(sort.id, 0)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            {/* Mengderabatten og rabattkoden står hver på sin linje, med beløpene Medusa har regnet på linjene. */}
            <dl className="sum" id="sum" aria-busy={venter}>
              {noe && regnet && (
                <>
                  <div>
                    <dt>{hva}</dt>
                    <dd>{kr(regnet.sum)}</dd>
                  </div>
                  {rabatt!.belop > 0 && (
                    <div className="spart">
                      <dt>
                        <em className="pst">{t("antall.minusProsent", { prosent: rabatt!.prosent })}</em>{" "}
                        {t("brett.duHar", { antall: rabatt!.teller })}
                      </dt>
                      <dd>−{kr(rabatt!.belop)}</dd>
                    </div>
                  )}
                  {regnet.rabattkode && regnet.rabattkode.belop > 0 && (
                    <div className="spart">
                      <dt>
                        <em className="pst">{t("antall.minusProsent", { prosent: regnet.rabattkode.prosent })}</em>{" "}
                        {t("sluttsalg.kode.linje", { kode: regnet.rabattkode.kode })}
                        <small>{t("sluttsalg.kode.under")}</small>
                      </dt>
                      <dd>−{kr(regnet.rabattkode.belop)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>{regnet.tillegg ? t("tillegg.frakt", { nummer: regnet.tillegg.nummer }) : t("side.frakt")}</dt>
                    <dd>{kr(regnet.frakt)}</dd>
                  </div>
                </>
              )}
            </dl>
            <div className="brettbunn">
              <dl className="sum" id="betale" aria-busy={venter}>
                {noe && (
                  <div className="alt">
                    <dt>{t("brett.aBetale")}</dt>
                    <dd>{regnet ? kr(regnet.a_betale) : "…"}</dd>
                  </div>
                )}
              </dl>
              {/* Hvor lite som skal til for neste trinn på rabattstigen. */}
              {noe && rabatt && rabatt.teller > 0 && rabatt.neste && (
                <p className="dytt" id="dytt">
                  {t.rich(rabatt.prosent > 0 ? "brett.dyttIStedet" : "brett.dytt", {
                    teller: rabatt.teller,
                    mangler: rabatt.neste.mangler,
                    neste: rabatt.neste.prosent,
                    prosent: rabatt.prosent,
                    b: (del) => <b>{del}</b>,
                  })}
                  {utenfor && ` ${t("brett.utenfor")}`}
                </p>
              )}
              {/* Rabattkoden, bare i sluttsalget. */}
              <Rabattkodefelt
                dropp={dropp.handle}
                brett={brett}
                lenke={props.lenke}
                ny={props.nytt}
                glemLenke={props.glemLenke}
              />
              {/* Til kassen (/bonde/<bonde>/dropp/<dropp>/kasse). Sperret mens brettet er tomt, mens en endring er
                  underveis, og når droppet ikke kan bestilles. Kassen leser brettet fra Medusa, så den må vente på
                  siste endring. */}
              {noe && regnet && !venter && dropp.kan_bestilles && dropp.bonde ? (
                <Link className="knapp" id="videre" href={kasseadresse(dropp.bonde.handle, dropp.handle)}>
                  {t("brett.tilBestilling")}
                </Link>
              ) : (
                <button type="button" className="knapp" id="videre" disabled>
                  {t("brett.tilBestilling")}
                </button>
              )}
              <p className="smatt">
                {(brett?.bindende ?? dropp.fase === "sluttsalg")
                  ? t("sluttsalg.forKassenSlutt")
                  : dropp.frist_at
                    ? t("sluttsalg.forKassenFrist", {
                        frist: format.dateTime(new Date(dropp.frist_at), { day: "numeric", month: "long", timeZone: "Europe/Oslo" }),
                      })
                    : t("brett.forKassen")}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

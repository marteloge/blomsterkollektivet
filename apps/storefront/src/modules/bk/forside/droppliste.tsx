import { Droppkort } from "@lib/bk/typer"
import Bondemerke from "@modules/bk/felles/bondemerke"
import { dagerTil, dato, flere } from "@modules/bk/felles/format"
import Link from "next/link"
import { CSSProperties } from "react"

// Hoder per rad: én mer enn kvadratroten, så 13 gir 5 og 8 gir 4 som i skissen. Aldri flere enn det finnes, så 3 står på én rad.
const perRad = (antall: number) => Math.max(1, Math.min(antall, Math.ceil(Math.sqrt(antall)) + 1))

// Merkelappen sier hvor mye det haster.
const merkelapp = (d: Droppkort) => {
  if (d.status === "apent") {
    return d.frist_at ? `${flere(dagerTil(d.frist_at), "dag", "dager")} igjen å bestille` : "Åpent nå"
  }
  if ((d.status === "kommer" || d.status === "planlagt") && d.apner_at) {
    return `Åpner om ${dagerTil(d.apner_at)} dager`
  }
  return "Kommer"
}

// Hold over en blomst (eller trykk på den) for å se hva den heter. Lenken øverst til høyre går til droppet (nederst på mobil).
export default function Droppliste({ dropp }: { dropp: Droppkort[] }) {
  if (!dropp.length) {
    return <p>Ingen dropp er åpne akkurat nå.</p>
  }
  return (
    <ul className="droppliste" id="droppliste">
      {dropp.map((d, i) => {
        const hoder = d.hoder.filter((h) => h.portrett)
        return (
          <li key={d.handle} data-vis style={{ "--i": i } as CSSProperties}>
            <article className="droppkort">
              <div className="hoder" style={{ "--per": perRad(hoder.length) } as CSSProperties}>
                {hoder.map((h, j) => (
                  <button key={j} type="button" className="hodeknapp" aria-label={`${h.navn}, ${h.om}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={h.portrett!.url} alt="" loading="lazy" />
                    <span className="navn">
                      <b>{h.navn}</b>
                      {h.om}
                    </span>
                  </button>
                ))}
                <span className="merkelapp">{merkelapp(d)}</span>
              </div>
              <div className="kortinfo">
                <div className="kortopp">
                  {d.bonde && <Bondemerke bonde={d.bonde} />}
                  <Link className="tildropp" href={`/dropp/${d.handle}`}>
                    <span>{d.status === "apent" ? "Gå til droppet" : "Se droppet"}</span>
                    <svg viewBox="0 0 32 16" aria-hidden="true">
                      <path d="M0 8h30M23 1l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  </Link>
                </div>
                <h3>{d.navn}</h3>
                <p className="omdropp">{d.ingress}</p>
                <ul className="tagger">
                  {d.tagger.map((t) => (
                    <li key={`t-${t}`}>{t}</li>
                  ))}
                  {d.levering.map((t) => (
                    <li key={`l-${t}`} className="levering">
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="nar">
                  {d.frist_at ? (
                    <span>
                      <i>Bestill innen</i>
                      <b>{dato(d.frist_at)}</b>
                    </span>
                  ) : d.apner_at ? (
                    <span>
                      <i>Åpner</i>
                      <b>{dato(d.apner_at)}</b>
                    </span>
                  ) : null}
                  <span>
                    <i>Sendes</i>
                    <b>{d.sendes}</b>
                  </span>
                </div>
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}

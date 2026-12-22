import { droppadresse } from "@lib/bk/nettsted"
import { Droppkort } from "@lib/bk/typer"
import Bondemerke from "@modules/bk/felles/bondemerke"
import { dagerTil } from "@modules/bk/felles/format"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { CSSProperties } from "react"

// Hoder per rad: én mer enn kvadratroten, så 13 gir 5 og 8 gir 4 som i skissen. Aldri flere enn det finnes, så 3 står på én rad.
const perRad = (antall: number) => Math.max(1, Math.min(antall, Math.ceil(Math.sqrt(antall)) + 1))

// Hold over en blomst (eller trykk på den) for å se hva den heter. Lenken øverst til høyre går til droppet (nederst på mobil).
export default function Droppliste({ dropp }: { dropp: Droppkort[] }) {
  const t = useTranslations("forside.droppliste")
  const format = useFormatter()
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })

  // Merkelappen sier hvor mye det haster.
  const merkelapp = (d: Droppkort) => {
    if (d.status === "apent") {
      return d.frist_at ? t("igjen", { dager: dagerTil(d.frist_at) }) : t("apentNa")
    }
    if ((d.status === "kommer" || d.status === "planlagt") && d.apner_at) {
      return t("apnerOm", { dager: dagerTil(d.apner_at) })
    }
    return t("kommer")
  }

  if (!dropp.length) {
    return <p>{t("ingen")}</p>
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
                  <Link className="tildropp" href={droppadresse(d.bonde?.handle, d.handle)}>
                    <span>{d.status === "apent" ? t("gaTil") : t("se")}</span>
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
                      <i>{t("bestillInnen")}</i>
                      <b>{dato(d.frist_at)}</b>
                    </span>
                  ) : d.apner_at ? (
                    <span>
                      <i>{t("apner")}</i>
                      <b>{dato(d.apner_at)}</b>
                    </span>
                  ) : null}
                  <span>
                    <i>{t("sendes")}</i>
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

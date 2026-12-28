import { droppadresse } from "@lib/bk/nettsted"
import { Droppkort } from "@lib/bk/typer"
import { bondeneI } from "@modules/bk/felles/bondemerke"
import { fargeord } from "@modules/bk/bibliotek/tekster"
import { dagerTil } from "@modules/bk/felles/format"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { CSSProperties } from "react"
import { Pil } from "./ikoner"

// DROPPENE. De åpne står stort, som på forsiden, men uten bondemerket: siden er bondens. De som kommer, står under, mindre.
// Et dropp bonden har sammen med andre bønder, sier hvem («Sammen med Blom i vase»), og lenken går til hovedbondens adresse.
// Butikken viser bare dropp som er planlagt, kommer eller er åpne, så tidligere dropp er ikke med.

// Hoder per rad: én mer enn kvadratroten, som i droppkortene på forsiden.
const perRad = (antall: number) => Math.max(1, Math.min(antall, Math.ceil(Math.sqrt(antall)) + 1))

export default function Droppene({
  bonde,
  merke,
  navn,
  dropp,
}: {
  bonde: string
  merke: string
  navn: string
  dropp: Droppkort[]
}) {
  const t = useTranslations("bonde.dropp")
  const ts = useTranslations("dropp.sluttsalg")
  const format = useFormatter()
  const tb = useTranslations("bibliotek")
  const om = (h: Droppkort["hoder"][number]) => [h.serie, fargeord(tb, format, h)].filter(Boolean).join(" · ")
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })
  const apne = dropp.filter((d) => d.status === "apent")
  const kommer = dropp.filter((d) => d.status !== "apent")
  const sammenMed = (d: Droppkort) => {
    const andre = bondeneI(d).filter((b) => b.handle !== bonde)
    return andre.length
      ? t("sammenMed", { bonder: format.list(andre.map((b) => b.merke), { type: "conjunction" }) })
      : null
  }

  return (
    <section className="bredde droppene" id="dropp" aria-labelledby="dropptittel">
      <h2 id="dropptittel" data-vis>
        {t("tittel", { merke })}
      </h2>
      <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
        {t("under", { navn })}
      </p>
      {apne.length > 0 && (
        <ul className="droppliste">
          {apne.map((d, i) => {
            const hoder = d.hoder.filter((h) => h.portrett)
            return (
              <li key={d.handle} data-vis style={{ "--i": i + 2 } as CSSProperties}>
                <article className="droppkort">
                  <div className="hoder" style={{ "--per": perRad(hoder.length) } as CSSProperties}>
                    {hoder.map((h, j) => (
                      <button key={j} type="button" className="hodeknapp" aria-label={`${h.navn}, ${om(h)}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={h.portrett!.url} alt="" loading="lazy" />
                        <span className="navn">
                          <b>{h.navn}</b>
                          {om(h)}
                        </span>
                      </button>
                    ))}
                    <span className="merkelapp">
                      {d.fase === "sluttsalg" && d.stenger_at
                        ? ts("liste", { dager: dagerTil(d.stenger_at) })
                        : d.frist_at
                          ? t("igjen", { dager: dagerTil(d.frist_at) })
                          : t("apent")}
                    </span>
                  </div>
                  <div className="kortinfo">
                    <div className="kortopp">
                      <span className="status">{t("apent")}</span>
                      <Link className="tildropp" href={droppadresse(d.bonde?.handle ?? bonde, d.handle)}>
                        <span>{t("gaTil")}</span>
                        <Pil />
                      </Link>
                    </div>
                    <h3>{d.navn}</h3>
                    {sammenMed(d) && <p className="sammen">{sammenMed(d)}</p>}
                    {d.ingress && <p className="omdropp">{d.ingress}</p>}
                    <ul className="tagger">
                      {d.tagger.map((x) => (
                        <li key={`t-${x}`}>{x}</li>
                      ))}
                      {d.levering.map((x) => (
                        <li key={`l-${x}`} className="levering">
                          {x}
                        </li>
                      ))}
                    </ul>
                    <div className="nar">
                      {d.fase === "sluttsalg" && d.stenger_at ? (
                        <span>
                          <i>{ts.rich("til", { merke: (del) => del })}</i>
                          <b>{dato(d.stenger_at)}</b>
                        </span>
                      ) : (
                        d.frist_at && (
                          <span>
                            <i>{t("bestillInnen")}</i>
                            <b>{dato(d.frist_at)}</b>
                          </span>
                        )
                      )}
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
      )}

      {kommer.length > 0 && (
        <div className="flere">
          <div data-vis>
            <h3>{t("kommer")}</h3>
            {kommer.map((d) => (
              <div className="kommende" key={d.handle}>
                <span className="smahoder">
                  {d.hoder
                    .filter((h) => h.portrett)
                    .slice(0, 3)
                    .map((h, i) => (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img key={i} src={h.portrett!.url} alt="" loading="lazy" />
                    ))}
                </span>
                <h4>{d.navn}</h4>
                <p>
                  {sammenMed(d) && `${sammenMed(d)}. `}
                  {d.apner_at ? t("apner", { dato: dato(d.apner_at) }) : t("apnerSnart")}
                </p>
                <Link className="lenke" href={droppadresse(d.bonde?.handle ?? bonde, d.handle)}>
                  {t("seDroppet")}
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

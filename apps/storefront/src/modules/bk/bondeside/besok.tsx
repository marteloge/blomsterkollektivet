import { Besok, Besokssted, Bilde } from "@lib/bk/bondeside-typer"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties } from "react"
import { apningstekst } from "./apningstekst"
import { Sted } from "./ikoner"
import { fokus } from "./lenker"
import { apenNa, klokke, middag, Na, nesteApning, sesongmaneder } from "./tid"

// BESØK. Om det er åpent akkurat nå, og når det åpner neste gang, regnet ut på serveren i norsk tid. Til høyre: hvor,
// når og sesongen, med en liten årsstrek per sted. Adressen er bare området (stedet fra toppen): den fulle adressen
// står ikke i det offentlige svaret fra Medusa.

export default function Besoket(props: {
  besok: Besok
  steder: Besokssted[]
  na: Na
  sprak: string
  stedsnavn: string
  navn: string
  epost: string | null
  bilde: Bilde | null
}) {
  const { besok, steder, na, sprak, stedsnavn, navn, epost, bilde } = props
  const t = useTranslations("bonde.besok")
  const format = useFormatter()
  const { stor, dager, tid, sesong } = apningstekst(t, format, sprak)

  const apne = steder.filter((s) => apenNa(s, na))
  const forst = steder
    .map((s) => ({ sted: s, dato: nesteApning(s, na) }))
    .filter((x): x is { sted: Besokssted; dato: string } => !!x.dato)
    .sort((a, b) => a.dato.localeCompare(b.dato) || a.sted.fra.localeCompare(b.sted.fra))[0]
  const status = apne.length
    ? format.list(
        apne.map((s) => t("aapenTil", { sted: s.navn, tid: klokke(s.til, sprak) })),
        { type: "conjunction" }
      )
    : forst
    ? t("apnerNeste", {
        sted: forst.sted.navn,
        ukedag: format.dateTime(middag(forst.dato), { weekday: "long" }),
        dato: format.dateTime(middag(forst.dato), { day: "numeric", month: "long" }),
        tid: klokke(forst.sted.fra, sprak),
      })
    : null
  const kart = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stedsnavn)}`
  const maned = Number(na.dato.slice(5, 7)) - 1

  return (
    <section className="bredde besok" id="besok" aria-labelledby="besoktittel">
      <h2 id="besoktittel" data-vis>
        {t("tittel")}
      </h2>
      <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
        {t("under", { navn })}
      </p>
      <div className={`besokkort${steder.length ? "" : " utentider"}`} data-vis style={{ "--i": 2 } as CSSProperties}>
        <div className="statusfelt">
          {steder.length > 0 && (
            <>
              <p className={`apentna${apne.length ? " apen" : ""}`}>{apne.length ? t("apentNa") : t("stengtNa")}</p>
              {status && <p className="nesteapning">{stor(status)}.</p>}
            </>
          )}
          {bilde && (
            <figure className="besokbilde">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={bilde.fil} alt="" loading="lazy" style={{ "--fokus": fokus(bilde.fokus) } as CSSProperties} />
            </figure>
          )}
          <p className="adresse">
            <Sted />
            {stedsnavn}
          </p>
          <a className="knapp kontur" href={kart} target="_blank" rel="noopener">
            {t("veibeskrivelse")}
          </a>
        </div>
        <div className="tider">
          {steder.length > 0 && (
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("hvor")}</th>
                  <th scope="col">{t("nar")}</th>
                  <th scope="col">{t("sesong")}</th>
                </tr>
              </thead>
              <tbody>
                {steder.map((s) => {
                  const pa = sesongmaneder(s)
                  return (
                    <tr key={s.id}>
                      <th scope="row">
                        <b>{s.navn}</b>
                        {s.tekst && <span>{s.tekst}</span>}
                      </th>
                      <td>
                        <b>{dager(s)}</b>
                        <span>{tid(s)}</span>
                        {apenNa(s, na) && <span className="chip apen">{t("apentNa")}</span>}
                      </td>
                      <td>
                        <b>{sesong(s)}</b>
                        <span className="aar" aria-hidden="true">
                          {pa.map((p, i) => (
                            <i
                              key={i}
                              className={[p ? "pa" : "", i === maned ? "na" : ""].join(" ").trim() || undefined}
                            />
                          ))}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
          {(besok.avtale || epost) && (
            <p className="ellers">
              {besok.avtale}
              {besok.avtale && epost && " "}
              {epost &&
                t.rich("skrivTil", {
                  epost,
                  lenke: (tekst) => (
                    <a className="lenke" href={`mailto:${epost}`}>
                      {tekst}
                    </a>
                  ),
                })}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

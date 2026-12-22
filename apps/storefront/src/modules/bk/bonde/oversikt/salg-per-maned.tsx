import type { Bondeoversikt } from "@lib/bk/oversikt"
import { getTranslations } from "next-intl/server"
import { oversiktsformat } from "./format"

// SALG PER MÅNED: stolper i ren CSS for de siste 12 månedene. Stolpene er pynt for øyet; skjermleseren får tabellen
// under, som er skjult for synet.
export default async function SalgPerManed({ o }: { o: Bondeoversikt }) {
  const t = await getTranslations("admin.oversikt.salg")
  const { format, kroner } = await oversiktsformat(o.valuta)
  const maneder = o.salg.per_maned
  const storst = Math.max(0, ...maneder.map((m) => m.sum))
  // «2026-12» er en måned, ikke et tidspunkt: midt i måneden i UTC, så ingen tidssone flytter den.
  const navn = (maned: string, lengde: "short" | "long") =>
    format.dateTime(new Date(`${maned}-15T12:00:00Z`), { month: lengde, ...(lengde === "long" ? { year: "numeric" } : {}), timeZone: "UTC" })

  return (
    <section className="ov-del" aria-labelledby="ov-salg">
      <h2 id="ov-salg">{t("tittel")}</h2>
      {storst === 0 ? (
        <p className="bonde-tomt">{t("tomt")}</p>
      ) : (
        <>
          <div className="ov-maneder" aria-hidden="true">
            {maneder.map((m) => (
              <div key={m.maned} className="ov-maned" title={`${navn(m.maned, "long")}: ${kroner(m.sum)}`}>
                <span className="ov-maned-sum">{m.sum > 0 ? format.number(m.sum, { style: "currency", currency: o.valuta.toUpperCase(), notation: "compact", maximumFractionDigits: 1 }) : ""}</span>
                <span className="ov-maned-stolpe" style={{ height: `${(m.sum / storst) * 100}%` }} />
                <span className="ov-maned-navn">{navn(m.maned, "short")}</span>
              </div>
            ))}
          </div>
          <table className="ov-skjult">
            <caption>{t("tittel")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("maned")}</th>
                <th scope="col">{t("sum")}</th>
                <th scope="col">{t("ordre")}</th>
              </tr>
            </thead>
            <tbody>
              {maneder.map((m) => (
                <tr key={m.maned}>
                  <th scope="row">{navn(m.maned, "long")}</th>
                  <td>{kroner(m.sum)}</td>
                  <td>{format.number(m.ordre)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}

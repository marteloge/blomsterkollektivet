import type { Bondeoversikt } from "@lib/bk/oversikt"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { oversiktsformat } from "./format"

// DET SOM SKJER: de neste hendelsene, med hvor mange som er påmeldt.
export default async function Kommende({ o }: { o: Bondeoversikt }) {
  // Gjentakelsen med de samme ordene som hendelsesredigeringen på /admin/siden.
  const [t, tg] = await Promise.all([getTranslations("admin.oversikt.kommende"), getTranslations("admin.siden.skjer")])
  const { format } = await oversiktsformat(o.valuta)
  // Datoen er en kalenderdag («2026-12-30» eller ISO): vises som dagen den er, uten å flyttes av tidssonen.
  const dag = (dato: string) =>
    format.dateTime(new Date(`${dato.slice(0, 10)}T12:00:00Z`), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })

  return (
    <section className="ov-del" aria-labelledby="ov-kommende">
      <div className="ov-delhode">
        <h2 id="ov-kommende">{t("tittel")}</h2>
        <Link className="lenke" href="/admin/pameldinger">
          {t("alle")}
        </Link>
      </div>
      {o.kommende.length === 0 ? (
        <p className="bonde-tomt">
          {t("tomt")}{" "}
          <Link className="lenke" href="/admin/siden">
            {t("leggInn")}
          </Link>
        </p>
      ) : (
        <ul className="ov-liste">
          {o.kommende.map((h) => (
            <li key={`${h.hendelse_id}${h.dato}`}>
              <span className="ov-dato">
                {dag(h.dato)}
                {h.fra && ` · ${h.fra}${h.til ? `–${h.til}` : ""}`}
              </span>
              <span className="ov-listetittel">{h.tittel}</span>
              {h.gjentas !== "nei" && (
                <span className="ov-dus">{h.gjentas === "uke" ? tg("gjentasUke") : tg("gjentasManed")}</span>
              )}
              {h.pameldte !== null && (
                <span className="ov-dus">
                  {h.plasser !== null
                    ? t("pameldte", { pameldte: h.pameldte, plasser: h.plasser })
                    : t("pameldteUten", { pameldte: h.pameldte })}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

import type { Samtalerad } from "@lib/bk/samtale"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { systemlinje } from "./meldinger"

// LISTEN over samtaler, nyeste aktivitet først. Uleste er uthevet og har tallet som tekst. «her» er samtalen som er
// åpen, «sok» legges på lenkene så filteret blir stående.
export default function Samtaleliste({
  samtaler,
  base,
  her,
  sok = "",
  jeg,
}: {
  samtaler: Samtalerad[]
  base: string
  her?: string
  sok?: string
  jeg: "bonde" | "kunde"
}) {
  const t = useTranslations("samtale")
  const format = useFormatter()
  if (samtaler.length === 0) {
    return <p className="sa-tomt">{t("liste.ingen")}</p>
  }
  return (
    <ul className="sa-liste">
      {samtaler.map((s) => {
        const hvem = jeg === "kunde" ? (s.bonde_navn ?? s.kunde_navn) : s.kunde_navn
        return (
          <li key={s.id}>
            <Link
              href={`${base}/${s.id}${sok}`}
              className="sa-rad"
              data-ulest={s.ulest > 0 || undefined}
              aria-current={s.id === her ? "page" : undefined}
            >
              <span className="sa-radtopp">
                <b>{hvem}</b>
                {s.sist_melding_at && (
                  <time dateTime={s.sist_melding_at}>{format.relativeTime(new Date(s.sist_melding_at))}</time>
                )}
              </span>
              <span className="sa-emne">
                <span className="sa-type">{t(`type.${s.type}`)}</span> {s.emne}
              </span>
              {s.siste && (
                <span className="sa-utdrag">
                  {s.siste.fra === jeg ? `${t("du")}: ` : ""}
                  {s.siste.fra === "system" ? systemlinje(t, s.siste.system_nokkel, s.siste.system_verdier) : s.siste.utdrag}
                </span>
              )}
              {(s.ulest > 0 || s.status === "lukket") && (
                <span className="sa-merker">
                  {s.ulest > 0 && <span className="sa-ulest">{t("liste.ulest", { antall: s.ulest })}</span>}
                  {s.status === "lukket" && <span className="sa-lukket">{t("liste.lukket")}</span>}
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

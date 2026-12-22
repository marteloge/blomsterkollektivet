import type { Bondeoversikt } from "@lib/bk/oversikt"
import { getTranslations } from "next-intl/server"
import { oversiktsformat } from "./format"

// TALLENE: fire kort. Siste 30 dager har retningen mot de 30 dagene før.
export default async function Tallkort({ o }: { o: Bondeoversikt }) {
  const t = await getTranslations("admin.oversikt.tall")
  const { format, kroner } = await oversiktsformat(o.valuta)
  const na = o.salg.siste_30.sum
  const for30 = o.salg.forrige_30.sum
  const endring = for30 > 0 ? (na - for30) / for30 : null
  const prosent = endring === null ? "" : format.number(Math.abs(endring), { style: "percent", maximumFractionDigits: 0 })
  const retning =
    endring === null
      ? { tekst: t("ingenFor"), vei: "flat" }
      : Math.round(endring * 100) === 0
        ? { tekst: t("likt"), vei: "flat" }
        : endring > 0
          ? { tekst: t("opp", { prosent }), vei: "opp" }
          : { tekst: t("ned", { prosent }), vei: "ned" }

  return (
    <section className="ov-del" aria-labelledby="ov-tall">
      <h2 id="ov-tall">{t("tittel")}</h2>
      <ul className="ov-tall">
        <li>
          <span className="ov-tall-navn">{t("solgtIAr")}</span>
          <b>{kroner(o.salg.i_ar.sum)}</b>
          <span className="ov-tall-under">{t("plugger", { antall: o.salg.i_ar.plugger })}</span>
        </li>
        <li>
          <span className="ov-tall-navn">{t("siste30")}</span>
          <b>{kroner(na)}</b>
          <span className="ov-tall-under" data-vei={retning.vei}>
            {retning.tekst}
          </span>
        </li>
        <li>
          <span className="ov-tall-navn">{t("bestillingerIAr")}</span>
          <b>{format.number(o.salg.i_ar.ordre)}</b>
          <span className="ov-tall-under">{t("bestillinger", { antall: o.salg.siste_30.ordre })} · {t("siste30").toLowerCase()}</span>
        </li>
        <li>
          <span className="ov-tall-navn">{t("folgere")}</span>
          <b>{format.number(o.folgere)}</b>
          <span className="ov-tall-under">{t("folgerForklaring")}</span>
        </li>
      </ul>
    </section>
  )
}

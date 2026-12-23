import { droppsnarvei } from "@lib/bk/nettsted"
import type { Bondeoversikt } from "@lib/bk/oversikt"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { oversiktsformat } from "./format"

const DAG = 24 * 60 * 60 * 1000

// UTE NÅ: et kort per dropp som er i butikken, med fristen, hvor mye som er solgt, og sortene som snart er borte.
export default async function UteNa({ o }: { o: Bondeoversikt }) {
  const [t, ta] = await Promise.all([getTranslations("admin.oversikt.ute"), getTranslations("admin")])
  const { format, kroner, dato } = await oversiktsformat(o.valuta)
  const na = new Date(o.na).getTime()

  return (
    <section className="ov-del" aria-labelledby="ov-ute">
      <h2 id="ov-ute">{t("tittel")}</h2>
      {o.ute.length === 0 ? (
        <p className="bonde-tomt">
          {t("tomt")}{" "}
          <Link className="lenke" href="/admin/dropp/ny">
            {ta("oversikt.sokOmNytt")}
          </Link>
        </p>
      ) : (
        <ul className="ov-ute">
          {o.ute.map((dropp) => {
            // I sluttsalget teller kortet ned til dagen droppet lukker for pakking, ikke til bestillingsfristen.
            const sluttsalg = dropp.fase === "sluttsalg" && dropp.stenger_at ? dropp.stenger_at : null
            const slutt = sluttsalg ?? dropp.frist_at
            const dager = slutt ? Math.ceil((new Date(slutt).getTime() - na) / DAG) : null
            const andel = dropp.plugger_totalt > 0 ? Math.min(1, dropp.plugger_solgt / dropp.plugger_totalt) : 0
            return (
              <li key={dropp.handle} className="ov-kort">
                <div className="ov-kort-topp">
                  <h3>{dropp.navn}</h3>
                  <span className="bonde-lapp" data-status={dropp.status}>
                    {ta(`droppstatus.${dropp.status}`)}
                  </span>
                </div>
                <p className="ov-frist">
                  {slutt && dager !== null
                    ? dager < 0
                      ? t("fristUte")
                      : t(sluttsalg ? "sluttsalg" : "frist", { dato: dato(slutt), dager })
                    : t("sendes", { nar: dropp.sendes.toLowerCase() })}
                </p>
                <div
                  className="ov-stolpe"
                  role="img"
                  aria-label={t("solgt", { solgt: format.number(dropp.plugger_solgt), totalt: format.number(dropp.plugger_totalt) })}
                >
                  <span style={{ width: `${andel * 100}%` }} />
                </div>
                <p className="ov-stolpetekst">
                  <span>{t("solgt", { solgt: format.number(dropp.plugger_solgt), totalt: format.number(dropp.plugger_totalt) })}</span>
                  <b>{t("igjen", { antall: dropp.plugger_igjen })}</b>
                </p>
                <p className="ov-dus">{t("salg", { ordre: dropp.ordre, sum: kroner(dropp.sum) })}</p>
                {dropp.sorter.length > 0 && (
                  <>
                    <h4>{t("farrest")}</h4>
                    <ul className="ov-sorter">
                      {dropp.sorter.slice(0, 3).map((sort) => {
                        const merke =
                          sort.igjen <= 0 ? "utsolgt" : sort.totalt > 0 && sort.igjen / sort.totalt < 0.1 ? "nesten" : null
                        return (
                          <li key={sort.navn} data-merke={merke ?? undefined}>
                            <span>{sort.navn}</span>
                            <span>
                              {merke === "utsolgt" ? (
                                <b className="ov-merke">{t("utsolgt")}</b>
                              ) : (
                                <>
                                  {merke === "nesten" && <b className="ov-merke">{t("nestenUte")}</b>}{" "}
                                  {t("sortIgjen", { igjen: format.number(sort.igjen), totalt: format.number(sort.totalt) })}
                                </>
                              )}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </>
                )}
                <p className="ov-lenker">
                  <Link className="bonde-tekstknapp" href={`/admin/dropp/${dropp.handle}/ordre`}>
                    {t("bestillinger")}
                  </Link>
                  <Link className="bonde-tekstknapp" href={droppsnarvei(dropp.handle)}>
                    {t("iButikken")}
                  </Link>
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

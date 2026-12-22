import type { Bondeoversikt } from "@lib/bk/oversikt"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { oversiktsformat } from "./format"

// HENVENDELSER: de siste samtalene i innboksen og de siste omtalene, med «Ny» på det hun ikke har sett, og lenker dit.
export default async function Henvendelser({ o }: { o: Bondeoversikt }) {
  const [t, ts] = await Promise.all([getTranslations("admin.oversikt.henvendelser"), getTranslations("samtale.type")])
  const { format, dato } = await oversiktsformat(o.valuta)
  const v = o.vurderinger

  return (
    <section className="ov-del" aria-labelledby="ov-henvendelser">
      <h2 id="ov-henvendelser">{t("tittel")}</h2>
      <div className="ov-to">
        <div className="ov-kort">
          <div className="ov-delhode">
            <h3>{t("innboks")}</h3>
            <Link className="lenke" href="/admin/innboks">
              {t("alleMeldinger")}
            </Link>
          </div>
          {o.innboks.length === 0 ? (
            <p className="bonde-tomt">{t("ingenMeldinger")}</p>
          ) : (
            <ul className="ov-liste">
              {o.innboks.map((s) => (
                <li key={s.id}>
                  <span className="ov-dato">
                    {dato(s.sist_melding_at)} · {ts.has(s.type) ? ts(s.type) : s.type}
                    {s.ulest > 0 && <b className="ov-ny">{t("ny")}</b>}
                  </span>
                  <Link className="ov-listetittel" href={`/admin/innboks/${s.id}`}>
                    {s.emne}
                  </Link>
                  {s.utdrag && <span className="ov-dus">{s.utdrag}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="ov-kort">
          <div className="ov-delhode">
            <h3>{t("vurderinger")}</h3>
            <Link className="lenke" href="/admin/vurderinger">
              {t("alleVurderinger")}
            </Link>
          </div>
          {v.snitt !== null && v.antall > 0 && (
            <p className="ov-dus">
              {t("snitt", { snitt: format.number(v.snitt, { maximumFractionDigits: 1 }), antall: v.antall })}
            </p>
          )}
          {v.siste.length === 0 ? (
            <p className="bonde-tomt">{t("ingenVurderinger")}</p>
          ) : (
            <ul className="ov-liste">
              {v.siste.map((r) => (
                <li key={r.id}>
                  <span className="ov-dato">
                    <span className="ov-stjerner" role="img" aria-label={t("stjerner", { antall: r.stjerner })}>
                      {"★".repeat(r.stjerner)}
                      <span aria-hidden="true">{"★".repeat(Math.max(0, 5 - r.stjerner))}</span>
                    </span>
                    {dato(r.dato)}
                    {!r.lest && <b className="ov-ny">{t("ny")}</b>}
                  </span>
                  {r.tekst && <span className="ov-sitat">{r.tekst}</span>}
                  <span className="ov-dus">{r.gjelder}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

import type { Omtaler as Omtaledata } from "@lib/bk/vurdering"
import { getFormatter, getTranslations } from "next-intl/server"
import "styles/omtaler.css"
import Omtaleliste, { type Visomtale } from "./omtaleliste"

// HVA KUNDENE SIER (bolk 5, docs/vurderinger.md): omtalene på siden til bonden, etter design/blaatrykk/bonde.html.
// Snittet og fordelingen gjelder alle omtalene. Hver omtale er merket med hva den gjelder og kjøpet den kommer fra.
// Bonden kan svare, men ikke skjule. Delen kan flyttes, men ikke slås av, og vises fra den første omtalen.
// Brukes også i widgeten /innebygd/<bonde>/omtaler.

type Props = { omtaler: Omtaledata; merke: string; navn: string }

export default async function Omtaler({ omtaler, merke, navn }: Props) {
  const t = await getTranslations("bonde.omtaler")
  const format = await getFormatter()
  const snitt = omtaler.snitt ?? 0
  const snittTekst = format.number(snitt, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const visomtaler: Visomtale[] = omtaler.omtaler.map((o) => {
    const merket =
      o.gjelder_type === "bonde"
        ? o.aspekter.length
          ? t("merke.bondeAspekter", { navn, aspekter: o.aspekter.map((a) => t(`aspekt.${a}`)).join(", ") })
          : t("merke.bonde", { navn })
        : o.gjelder_type === "sort"
          ? o.gjelder_navn
          : t(`merke.${o.gjelder_type}`, { navn: o.gjelder_navn })
    const maned = format.dateTime(new Date(o.dato), { month: "long", year: "numeric" })
    return {
      id: o.id,
      om: o.gjelder_type,
      stjerner: o.stjerner,
      stjernetekst: t("stjerner", { antall: o.stjerner }),
      merke: merket,
      merkebilde: o.sort?.portrett ?? null,
      tekst: o.tekst,
      bilder: o.bilder.map((src, i) => ({ src, alt: t("bildeAlt", { nr: i + 1, navn: o.navn.split(",")[0] }) })),
      navn: o.navn,
      kilde: `${t(`kilde.${o.kilde.type}`, { navn: o.kilde.navn })} · ${maned}`,
      svar: o.svar ? { hvem: t("svar", { navn }), tekst: o.svar.tekst } : null,
    }
  })
  const filter = [
    { om: "alle", tekst: t("alle"), antall: omtaler.antall },
    { om: "sort", tekst: t("sort"), antall: omtaler.telling.sort },
    { om: "bonde", tekst: navn, antall: omtaler.telling.bonde },
    { om: "kurs", tekst: t("kurs"), antall: omtaler.telling.kurs },
    { om: "hendelse", tekst: t("hendelse"), antall: omtaler.telling.hendelse },
  ].filter((f) => f.om === "alle" || f.antall > 0)

  return (
    <section className="bredde omtaler" id="omtaler" aria-labelledby="omtalertittel">
      <div className="omtalehode">
        <div>
          <h2 id="omtalertittel">{t("tittel")}</h2>
          <p className="under">{t("under", { navn, merke })}</p>
        </div>
        {omtaler.antall > 0 && (
          <div className="snitt">
            <p className="snittall">
              <b>{snittTekst}</b>
              <span>
                <span
                  className="stjerner"
                  style={{ "--v": snitt } as React.CSSProperties}
                  role="img"
                  aria-label={t("snitt", { snitt: snittTekst })}
                >
                  ★★★★★
                </span>
                <span className="antall">{t("antall", { antall: omtaler.antall })}</span>
              </span>
            </p>
            <ul className="fordeling" aria-label={t("fordeling")}>
              {(["5", "4", "3", "2", "1"] as const).map((s) => {
                const antall = omtaler.fordeling[s] ?? 0
                return (
                  <li key={s} aria-label={t("fordelingRad", { antall, stjerner: s })}>
                    <span aria-hidden="true">{s}</span>
                    <i style={{ "--p": `${(antall / omtaler.antall) * 100}%` } as React.CSSProperties} />
                    <span aria-hidden="true">{antall}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
      {omtaler.antall === 0 ? (
        <p className="under">{t("ingen", { merke })}</p>
      ) : (
        <Omtaleliste omtaler={visomtaler} filter={filter} filtertekst={t("filter")} flere={t("flere")} />
      )}
    </section>
  )
}

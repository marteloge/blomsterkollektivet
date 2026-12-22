"use client"

import { avmeldSomBonde, Pameldingshendelse, Pameldingsrad } from "@lib/bk/pamelding"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { useState, useTransition } from "react"
import "styles/pamelding.css"

// PÅMELDINGENE hos bonden (/admin/pameldinger): hver hendelse med påmelding her, gang for gang, med hvem som kommer
// og hvordan hun når dem. Hun kan melde av én (deltakeren får en e-post) og kopiere e-postene til dem som kommer.
// De som har meldt seg av, står dempet nederst i gangen, så hun ser hva som har skjedd.

const middag = (dato: string) => new Date(`${dato}T12:00:00Z`)
const kl = (tid: string) => tid.replace(/^0/, "").replace(":00", "")

export default function Pameldinger({ hendelser: start }: { hendelser: Pameldingshendelse[] }) {
  const t = useTranslations("pamelding.admin")
  const format = useFormatter()
  const [hendelser, settHendelser] = useState(start)
  const [sporsmal, settSporsmal] = useState<string | null>(null)
  const [kopiert, settKopiert] = useState<string | null>(null)
  const [beskjed, settBeskjed] = useState<{ tekst: string; feil: boolean } | null>(null)
  const [venter, startAvmelding] = useTransition()

  if (!hendelser.length) {
    return (
      <div className="bonde-kort pameldinger-tom">
        <p>{t("ingen")}</p>
        <Link className="knapp bonde-liten" href="/admin/siden#skjer">
          {t("tilSiden")}
        </Link>
      </div>
    )
  }

  const avmeld = (p: Pameldingsrad) =>
    startAvmelding(async () => {
      const svar = await avmeldSomBonde(p.id)
      settSporsmal(null)
      if ("feil" in svar) {
        settBeskjed({ tekst: svar.feil, feil: true })
        return
      }
      settHendelser(svar.hendelser)
      settBeskjed({ tekst: t("nyAvmeldt", { navn: p.navn }), feil: false })
    })

  const kopier = async (nokkel: string, eposter: string[]) => {
    await navigator.clipboard.writeText(eposter.join(", "))
    settKopiert(nokkel)
  }

  return (
    <div className="pameldinger">
      <p
        className="pameldinger-beskjed"
        role={beskjed?.feil ? "alert" : "status"}
        data-feil={beskjed?.feil || undefined}
      >
        {beskjed?.tekst}
      </p>
      {hendelser.map((h) => {
        const tid =
          h.fra && h.til ? t("kl", { fra: kl(h.fra), til: kl(h.til) }) : h.fra ? t("klFra", { fra: kl(h.fra) }) : ""
        return (
          <section key={h.id} id={h.id} className="bonde-kort pameldinger-hendelse" aria-labelledby={`${h.id}-tittel`}>
            <h2 id={`${h.id}-tittel`}>{h.tittel}</h2>
            {h.pamelding !== "her" && <p className="bonde-merknad">{t("ikkeHer")}</p>}
            {h.ganger.map((g) => {
              const nokkel = `${h.id}-${g.dato}`
              const pameldt = g.pameldinger.filter((p) => p.status === "pameldt")
              const avmeldt = g.pameldinger.filter((p) => p.status === "avmeldt")
              const dag = format.dateTime(middag(g.dato), { weekday: "long", day: "numeric", month: "long" })
              return (
                <div key={g.dato} className="pameldinger-gang" data-over={g.over || undefined}>
                  <div className="pameldinger-ganghode">
                    <h3>
                      {dag.charAt(0).toLocaleUpperCase() + dag.slice(1)}
                      {tid ? `, ${tid}` : ""}
                    </h3>
                    <span className="bonde-lapp" data-status={g.over ? "utkast" : "apent"}>
                      {g.over
                        ? t("over")
                        : h.plasser
                          ? t("tatt", { tatt: g.pameldte, plasser: h.plasser })
                          : t("tattUten", { tatt: g.pameldte })}
                    </span>
                    {pameldt.length > 0 && (
                      <button
                        type="button"
                        className="smaknapp"
                        onClick={() =>
                          kopier(
                            nokkel,
                            pameldt.map((p) => p.epost),
                          )
                        }
                        aria-live="polite"
                      >
                        {kopiert === nokkel ? t("kopiert") : t("kopier")}
                      </button>
                    )}
                  </div>
                  {g.pameldinger.length === 0 ? (
                    <p className="bonde-tomt">{t("ingenPameldt")}</p>
                  ) : (
                    <ul className="pameldinger-liste">
                      {[...pameldt, ...avmeldt].map((p) => (
                        <li key={p.id} data-avmeldt={p.status === "avmeldt" || undefined}>
                          <div className="pameldinger-hvem">
                            <b>{p.navn}</b>
                            <span>{t("plasser", { antall: p.antall })}</span>
                            <span>
                              {t("pameldtDato", {
                                dato: format.dateTime(new Date(p.created_at), { day: "numeric", month: "short" }),
                              })}
                            </span>
                          </div>
                          <div className="pameldinger-kontakt">
                            <a href={`mailto:${p.epost}`}>{p.epost}</a>
                            {p.telefon && <a href={`tel:${p.telefon.replace(/\s/g, "")}`}>{p.telefon}</a>}
                          </div>
                          {p.melding && <p className="pameldinger-melding">«{p.melding}»</p>}
                          <div className="pameldinger-handling">
                            {p.status === "avmeldt" ? (
                              <span className="pameldinger-avmeldt">
                                {p.avmeldt_grunn === "avlyst"
                                  ? t("avlyst")
                                  : p.avmeldt_av === "bonde"
                                    ? t("avmeldtAvDeg")
                                    : t("avmeldtSelv")}
                              </span>
                            ) : g.over ? null : sporsmal === p.id ? (
                              <div
                                className="pameldinger-sporsmal"
                                role="group"
                                aria-label={t("avmeldNavn", { navn: p.navn })}
                              >
                                <p>{t("avmeldSpor", { navn: p.navn })}</p>
                                <button
                                  type="button"
                                  className="knapp bonde-liten"
                                  disabled={venter}
                                  onClick={() => avmeld(p)}
                                >
                                  {t("ja")}
                                </button>
                                <button type="button" className="bonde-tekstknapp" onClick={() => settSporsmal(null)}>
                                  {t("nei")}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="bonde-tekstknapp"
                                aria-label={t("avmeldNavn", { navn: p.navn })}
                                onClick={() => settSporsmal(p.id)}
                              >
                                {t("avmeld")}
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}

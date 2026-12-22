"use client"

import { useTranslations } from "next-intl"
import { CSSProperties, Fragment, useEffect, useState } from "react"
import { Agendagruppe, Agendapunkt } from "./agenda"
import MeldPaKnapp from "@modules/bk/pamelding/meld-pa-knapp"

// DET SOM SKJER. Det neste står stort til venstre, med hvor lenge det er til. Resten står i en liste etter måned.
// Filteret viser bare én gruppe. Et tilbud med data-velg (kurs, besøk) velger gruppen når kunden trykker på det.
// Alt er regnet ut på serveren (agenda.ts). Her filtreres det bare.

const VIS_FORST = 5

// kalender: adressen til kalenderen hennes (.ics), som kunden kan abonnere på eller legge inn.
export default function Skjer({ punkter, kalender }: { punkter: Agendapunkt[]; kalender: string }) {
  const t = useTranslations("bonde.skjer")
  const ti = useTranslations("innebygd")
  const th = useTranslations("hendelse.lenke")
  const [gruppe, settGruppe] = useState<Agendagruppe | "alle">("alle")
  const [alle, settAlle] = useState(false)
  const grupper = (["dropp", "kurs", "besok"] as const).filter((g) => punkter.some((p) => p.gruppe === g))

  const velg = (g: Agendagruppe | "alle") => {
    settGruppe(g)
    settAlle(false)
  }

  useEffect(() => {
    const trykk = (e: MouseEvent) => {
      const valgt = (e.target as HTMLElement).closest<HTMLElement>("[data-velg]")?.dataset.velg
      if (valgt === "kurs" || valgt === "besok") {
        settGruppe(valgt)
        settAlle(false)
      }
    }
    document.addEventListener("click", trykk)
    return () => document.removeEventListener("click", trykk)
  }, [])

  const liste = punkter.filter((p) => gruppe === "alle" || p.gruppe === gruppe)
  const [neste, ...resten] = liste
  const vises = alle ? resten : resten.slice(0, VIS_FORST)

  return (
    <section className="bredde skjer" id="skjer" aria-labelledby="skjertittel">
      <div className="radhode">
        <div>
          <h2 id="skjertittel" data-vis>
            {t("tittel")}
          </h2>
          <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
            {t("under")}
          </p>
          <p className="under" data-vis style={{ "--i": 2 } as CSSProperties}>
            <a className="lenke" href={kalender}>
              {ti("leggIKalenderen")}
            </a>
          </p>
        </div>
        {grupper.length > 1 && (
          <div className="filtre" role="group" aria-label={t("vis")} data-vis style={{ "--i": 2 } as CSSProperties}>
            {(["alle", ...grupper] as const).map((g) => (
              <button key={g} type="button" aria-pressed={gruppe === g} onClick={() => velg(g)}>
                {t(`gruppe.${g}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="skjergrid">
        <article className="neste" aria-live="polite">
          {neste ? (
            <>
              {neste.bilde && (
                <span className={`nestebilde${neste.bilde.hode ? " medhode" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={neste.bilde.src}
                    alt=""
                    style={{ objectPosition: neste.bilde.fokus ?? undefined } as CSSProperties}
                  />
                </span>
              )}
              <p className="nesteover">{t("neste")}</p>
              <p className="stor">
                <b>{neste.dag}</b>
                <span>
                  {neste.maned}
                  <br />
                  {neste.ukedag}
                </span>
              </p>
              <p className="nesterad">
                <span className={`merke m-${neste.gruppe}`}>{neste.merke}</span>
                <span className="omdager">{neste.omDager}</span>
              </p>
              <h3>{neste.side ? <a href={neste.side}>{neste.tittel}</a> : neste.tittel}</h3>
              {neste.tekst && <p className="nestetekst">{neste.tekst}</p>}
              <dl>
                {neste.fakta.map((f) => (
                  <Fragment key={f.nokkel}>
                    <dt>{f.nokkel}</dt>
                    <dd>{f.verdi}</dd>
                  </Fragment>
                ))}
              </dl>
              {(neste.pamelding || neste.side) && (
                <div className="knapper">
                  {neste.pamelding && <MeldPaKnapp punkt={{ ...neste, pamelding: neste.pamelding }} klasse="knapp" />}
                  {neste.side && (
                    <a className="knapp kontur" href={neste.side}>
                      {th(neste.type === "kurs" ? "omKurset" : "seTidene")}
                    </a>
                  )}
                </div>
              )}
              {neste.gjor && (
                <div className="knapper">
                  <a
                    className="knapp"
                    href={neste.gjor.href}
                    {...(neste.gjor.ekstern ? { target: "_blank", rel: "noopener" } : {})}
                  >
                    {neste.gjor.tekst}
                  </a>
                </div>
              )}
            </>
          ) : (
            <p className="nesteover">{t("ingenting")}</p>
          )}
        </article>
        <div className="agenda">
          <ol>
            {vises.map((p, i) => (
              <Fragment key={p.id}>
                {(i === 0 || vises[i - 1].manedAar !== p.manedAar) && (
                  <li className="mnd">
                    <h3>{p.manedAar}</h3>
                  </li>
                )}
                <li className="rad">
                  <div className="d">
                    <b>{p.dag}</b>
                    <span>{p.kortdag}</span>
                  </div>
                  <div className="hva">
                    <span className={`merke m-${p.gruppe}`}>{p.merke}</span>
                    <h4>{p.side ? <a href={p.side}>{p.tittel}</a> : p.tittel}</h4>
                    <p>{p.meta}</p>
                  </div>
                  {p.pamelding && (
                    <div className="gjor">
                      <MeldPaKnapp punkt={{ ...p, pamelding: p.pamelding }} klasse="smaknapp" />
                    </div>
                  )}
                  {p.gjor && (
                    <div className="gjor">
                      <a
                        className="smaknapp"
                        href={p.gjor.href}
                        {...(p.gjor.ekstern ? { target: "_blank", rel: "noopener" } : {})}
                      >
                        {p.gjor.tekst}
                      </a>
                    </div>
                  )}
                </li>
              </Fragment>
            ))}
          </ol>
          {resten.length > VIS_FORST && (
            <div className="agendabunn">
              <button type="button" className="smaknapp" onClick={() => settAlle(!alle)} aria-expanded={alle}>
                {alle ? t("visFaerre") : t("visAlle", { antall: resten.length })}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

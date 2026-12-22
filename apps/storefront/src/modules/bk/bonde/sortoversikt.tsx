"use client"

import { trekkSortforslag } from "@lib/bk/bonde"
import { Sortforslag, Valgbarart } from "@lib/bk/typer"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Bekreft from "./bekreft"
import { Portrett } from "./felter"
import Sortforslagsskjema from "./sortforslag"

// SIDEN «SORTER»: sortene bonden har foreslått, med svaret på hver av dem, og knappen for å legge til en ny.
// Hun kan legge til en sort her uten å holde på med et dropp. Et forslag som venter, kan hun trekke, og et forslag
// administrator har bedt henne rette, retter hun i det samme skjemaet og sender på nytt.

export default function Sortoversikt(props: { forslag: Sortforslag[]; arter: Valgbarart[] }) {
  const ruter = useRouter()
  const [apen, settApen] = useState(false)
  // Forslaget hun retter, når skjemaet for det er åpent.
  const [retter, settRetter] = useState<Sortforslag | null>(null)
  const t = useTranslations("admin")
  const format = useFormatter()

  return (
    <div className="bonde-oversikt">
      <header className="bonde-topp">
        <div>
          <h1>{t("sortoversikt.tittel")}</h1>
          <p className="konto-ingress">{t("sortoversikt.ingress")}</p>
        </div>
        <button type="button" className="knapp" onClick={() => settApen(true)}>
          {t("sortoversikt.leggTil")}
        </button>
      </header>

      <section>
        <h2>{t("sortoversikt.foreslatt")}</h2>
        {props.forslag.length === 0 && <p className="bonde-tomt">{t("sortoversikt.ingen")}</p>}
        <ul className="bonde-rader">
          {props.forslag.map((f) => (
            <li key={f.id} className="bonde-rad">
              <Portrett url={f.bilde} navn={f.fullt_navn} />
              <div className="bonde-radtekst">
                <h3>{f.fullt_navn}</h3>
                <p>
                  <i lang="la">{f.artsnavn}</i>
                </p>
                {f.status === "foreslatt" && f.rettet_at && (
                  <p className="bonde-neste">
                    {t("sortoversikt.rettet", {
                      dato: format.dateTime(new Date(f.rettet_at), { day: "numeric", month: "long" }),
                    })}
                  </p>
                )}
                {f.status === "rettes" && <p className="bonde-neste">{t("sortoversikt.skalRettes")}</p>}
              </div>
              <span className="bonde-lapp" data-status={f.status}>
                {t(`forslagsstatus.${f.status}`)}
              </span>
              {f.status === "godkjent" && (
                <div className="bonde-radknapper">
                  <Link className="bonde-tekstknapp" href={`/blomst/${f.slekt}/${f.sort}`}>
                    {t("sortoversikt.seSorten")}
                  </Link>
                </div>
              )}
              {f.status === "rettes" && f.retting && (
                <div className="bonde-radknapper">
                  <button type="button" className="knapp bonde-liten" onClick={() => settRetter(f)}>
                    {t("sortoversikt.rett")}
                  </button>
                </div>
              )}
              {(f.status === "avvist" || f.status === "rettes") && f.merknad && (
                <p className="bonde-merknad">{f.merknad}</p>
              )}
              {(f.status === "foreslatt" || f.status === "rettes") && (
                <div className="bonde-radtrekk">
                  <Bekreft
                    knapp={t("sortoversikt.trekk.knapp")}
                    sporsmal={t("sortoversikt.trekk.sporsmal", { sort: f.fullt_navn })}
                    tekst={t("sortoversikt.trekk.tekst")}
                    ja={t("sortoversikt.trekk.ja")}
                    avbryt={t("sortoversikt.trekk.avbryt")}
                    handling={async () => {
                      const svar = await trekkSortforslag(f.id)
                      if ("ok" in svar) {
                        ruter.refresh()
                      }
                      return svar
                    }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {apen && (
        <Sortforslagsskjema
          arter={props.arter}
          avbryt={() => settApen(false)}
          ferdig={() => {
            settApen(false)
            // Listen og artene hentes på nytt fra Medusa, så det nye forslaget står der.
            ruter.refresh()
          }}
        />
      )}

      {retter?.retting && (
        <Sortforslagsskjema
          arter={props.arter}
          rett={{ forslag: retter, retting: retter.retting }}
          avbryt={() => settRetter(null)}
          ferdig={() => {
            settRetter(null)
            ruter.refresh()
          }}
        />
      )}
    </div>
  )
}

"use client"

import { avmeld, MinPamelding } from "@lib/bk/pamelding"
import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"

// PÅMELDINGEN HENNES (/pamelding/<nokkel>, lenken i e-posten): status og «Meld meg av», med et spørsmål først, så
// hun ikke gir fra seg plassen ved et uhell. Ingen innlogging: nøkkelen i adressen er nok.

type Props = { nokkel: string; pamelding: MinPamelding; fakta: { nokkel: string; verdi: string }[] }

export default function MinPameldingVisning({ nokkel, pamelding: forst, fakta }: Props) {
  const t = useTranslations("pamelding.min")
  const [pamelding, settPamelding] = useState(forst)
  const [spor, settSpor] = useState(false)
  const [feil, settFeil] = useState<string | null>(null)
  const [nyAvmeldt, settNyAvmeldt] = useState(false)
  const [venter, startAvmelding] = useTransition()
  const merke = pamelding.bonde?.merke ?? ""

  const meldAv = () =>
    startAvmelding(async () => {
      settFeil(null)
      const svar = await avmeld(nokkel)
      if ("feil" in svar) {
        settFeil(svar.feil)
        return
      }
      settPamelding(svar.pamelding)
      settSpor(false)
      settNyAvmeldt(true)
    })

  const avmeldt = pamelding.status === "avmeldt"
  const avlyst = avmeldt && pamelding.avmeldt_grunn === "avlyst"
  return (
    <>
      <p className="pstatus" data-status={pamelding.status} role="status">
        {nyAvmeldt ? t("nyAvmeldt", { merke }) : avlyst ? t("avlyst") : avmeldt ? t("avmeldt") : t("pameldt")}
      </p>
      {avlyst ? (
        <p>{t("avlystTekst", { merke })}</p>
      ) : (
        avmeldt && pamelding.avmeldt_av === "bonde" && <p>{t("avmeldtAvBonde", { merke })}</p>
      )}
      <dl className="pfakta">
        {fakta.map((f) => (
          <div key={f.nokkel} className="pfaktarad">
            <dt>{f.nokkel}</dt>
            <dd>{f.verdi}</dd>
          </div>
        ))}
      </dl>
      {!pamelding.hendelse && !avlyst && <p className="pfullt">{t("hendelseBorte")}</p>}
      {feil && (
        <p className="pfeil" role="alert">
          {feil}
        </p>
      )}
      {!avmeldt &&
        (pamelding.kan_avmelde ? (
          spor ? (
            <div className="pspor" role="group" aria-label={t("meldAv")}>
              <p>{t("meldAvSpor")}</p>
              <div className="psend">
                <button type="button" className="knapp" onClick={meldAv} disabled={venter}>
                  {venter ? t("melderAv") : t("bekreft")}
                </button>
                <button type="button" className="smaknapp" onClick={() => settSpor(false)}>
                  {t("avbryt")}
                </button>
              </div>
            </div>
          ) : (
            <div className="psend">
              <button type="button" className="knapp kontur" onClick={() => settSpor(true)}>
                {t("meldAv")}
              </button>
            </div>
          )
        ) : (
          pamelding.hendelse && <p className="pfullt">{t("kanIkke")}</p>
        ))}
    </>
  )
}

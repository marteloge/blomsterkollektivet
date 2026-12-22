"use client"

import { useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"
import { HOYDEMELDING, Widget } from "./adresser"

// BYGG INN (/admin/innebygd): koden for hver widget med en knapp som kopierer den, og widgeten slik den blir, i en
// ramme som får høyden sin på samme måte som på nettsiden hennes. Nederst adressen til kalenderen.

type Widgetkode = { id: Widget; sti: string; kode: string; hoyde: number }

type Kopiert = "kopier" | "kopiert" | "marker"

// Kopierer og sier fra i to sekunder. Uten tilgang til utklippstavlen ber knappen henne markere selv.
function useKopier() {
  const [status, settStatus] = useState<Kopiert>("kopier")
  const tid = useRef<number>(undefined)
  useEffect(() => () => clearTimeout(tid.current), [])
  const kopier = async (tekst: string) => {
    try {
      await navigator.clipboard.writeText(tekst)
      settStatus("kopiert")
    } catch {
      settStatus("marker")
    }
    clearTimeout(tid.current)
    tid.current = window.setTimeout(() => settStatus("kopier"), 2000)
  }
  return [status, kopier] as const
}

function Widgetkort({ widget }: { widget: Widgetkode }) {
  const t = useTranslations("admin.innebygd")
  const [status, kopier] = useKopier()
  const [bredde, settBredde] = useState<"full" | "mobil">("full")
  const [hoyde, settHoyde] = useState(widget.hoyde)
  const ramme = useRef<HTMLIFrameElement>(null)

  // Det samme som skriptet i koden gjør: høyden fra widgeten i akkurat denne rammen.
  useEffect(() => {
    const lytt = (e: MessageEvent) => {
      if (
        e.origin === location.origin &&
        e.source === ramme.current?.contentWindow &&
        e.data?.type === HOYDEMELDING &&
        typeof e.data.hoyde === "number"
      ) {
        settHoyde(e.data.hoyde)
      }
    }
    addEventListener("message", lytt)
    return () => removeEventListener("message", lytt)
  }, [])

  return (
    <section className="ibadm-widget" aria-labelledby={`ib-${widget.id}`}>
      <h2 id={`ib-${widget.id}`}>{t(`widget.${widget.id}.navn`)}</h2>
      <p>{t(`widget.${widget.id}.tekst`)}</p>
      <div className="ibadm-grid">
        <div className="ibadm-kode">
          <label htmlFor={`kode-${widget.id}`}>{t("kode")}</label>
          <textarea
            id={`kode-${widget.id}`}
            readOnly
            value={widget.kode}
            rows={7}
            spellCheck={false}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button type="button" className="knapp bonde-liten" onClick={() => kopier(widget.kode)} aria-live="polite">
            {t(status)}
          </button>
        </div>
        <div className="ibadm-forhand">
          <div className="ibadm-forhandhode">
            <span>{t("forhand")}</span>
            <div role="group" aria-label={t("bredde.navn")}>
              {(["full", "mobil"] as const).map((b) => (
                <button key={b} type="button" aria-pressed={bredde === b} onClick={() => settBredde(b)}>
                  {t(`bredde.${b}`)}
                </button>
              ))}
            </div>
          </div>
          <div className="ibadm-flate">
            <iframe
              ref={ramme}
              src={widget.sti}
              title={t(`widget.${widget.id}.navn`)}
              style={{ height: hoyde, maxWidth: bredde === "mobil" ? 390 : undefined }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Innebygging({ widgeter, kalender, side }: { widgeter: Widgetkode[]; kalender: string; side: string }) {
  const t = useTranslations("admin.innebygd")
  const [status, kopier] = useKopier()
  const abonner = kalender.replace(/^https?:/, "webcal:")

  return (
    <>
      {widgeter.map((w) => (
        <Widgetkort key={w.id} widget={w} />
      ))}

      <section className="ibadm-kalender" aria-labelledby="ib-kalender">
        <h2 id="ib-kalender">{t("kalender.tittel")}</h2>
        <p>{t("kalender.tekst")}</p>
        <div className="ibadm-adresse">
          <label htmlFor="kalenderadresse">{t("kalender.adresse")}</label>
          <div>
            <input id="kalenderadresse" readOnly value={kalender} onFocus={(e) => e.currentTarget.select()} />
            <button type="button" className="knapp bonde-liten" onClick={() => kopier(kalender)} aria-live="polite">
              {t(status === "kopier" ? "kalender.kopier" : status)}
            </button>
          </div>
        </div>
        <p className="ibadm-lenker">
          <a className="lenke" href={abonner}>
            {t("kalender.abonner")}
          </a>
          <a className="lenke" href={kalender} download>
            {t("kalender.lastNed")}
          </a>
          <a className="lenke" href={`${side}#skjer`} target="_blank" rel="noopener">
            {t("kalender.paSiden")}
          </a>
        </p>
        <p className="ibadm-tips">{t("kalender.google")}</p>
      </section>
    </>
  )
}

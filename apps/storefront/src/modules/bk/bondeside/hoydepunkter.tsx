"use client"

import { useTranslations } from "next-intl"
import { CSSProperties } from "react"
import { Klokke } from "./ikoner"
import { useSideramme } from "./sideramme"

// HØYDEPUNKTENE: runde snarveier rett under toppen, slik bøndene kjenner det fra Instagram. Ringen sier hva det er:
// levende grønn for et åpent dropp, stiplet for et som kommer, fargerik for et album man ikke har sett, dempet ellers.
// Et album åpner bildene som en serie over hele skjermen. Resten er lenker til delen på siden.

export type Hoydepunkt = {
  nokkel: string
  navn: string
  til?: string
  album?: string
  bilde?: { src: string; fokus?: string; hode: boolean }
  blad?: { maned: string; dag: number }
  klokke?: boolean
  ring?: "apent" | "snart"
  lapp?: string
}

export default function Hoydepunkter({ punkter }: { punkter: Hoydepunkt[] }) {
  const t = useTranslations("bonde.topp")
  const { apneAlbum, sett } = useSideramme()
  if (!punkter.length) {
    return null
  }
  return (
    <nav className="bredde hoydepunkter" aria-label={t("hoydepunkter")}>
      <ul>
        {punkter.map((h, i) => {
          const ring = h.ring ?? (h.album ? (sett.has(h.album) ? "sett" : "ny") : "rolig")
          const merke = (
            <>
              <span className={`sirkel ring-${ring}${h.bilde?.hode ? " medhode" : ""}`}>
                <span className="flate">
                  {h.bilde ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={h.bilde.src} alt="" style={{ "--fokus": h.bilde.fokus } as CSSProperties} />
                  ) : h.blad ? (
                    <span className="blad">
                      <i>{h.blad.maned}</i>
                      <b>{h.blad.dag}</b>
                    </span>
                  ) : h.klokke ? (
                    <Klokke />
                  ) : null}
                </span>
                {h.lapp && <em>{h.lapp}</em>}
              </span>
              <span className="hnavn">{h.navn}</span>
            </>
          )
          return (
            <li key={h.nokkel} style={{ "--i": i } as CSSProperties}>
              {h.album ? (
                <button type="button" aria-haspopup="dialog" onClick={() => apneAlbum(h.album!)}>
                  {merke}
                </button>
              ) : (
                <a href={h.til}>{merke}</a>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

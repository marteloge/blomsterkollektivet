"use client"

import { useTranslations } from "next-intl"
import dynamic from "next/dynamic"
import Link from "next/link"
import { Ref, useImperativeHandle, useRef, useState } from "react"
import type { Kartsted } from "./utvalg"

// KARTET over droppene (design/runde17/dropp-ny.js, kartet): en modal dialog over siden, full skjerm på mobil.
// Listen over stedene til venstre gjør alt kartet gjør, også når kartet ikke kan lastes: et trykk på et sted viser
// droppene der, og knappen velger stedet som filter. Kartet (MapLibre, som bondekartet) lastes først når dialogen
// åpnes første gang.

const Droppkart = dynamic(() => import("./droppkart"), { ssr: false })

export type Kartstyring = { apne: () => void }

type Props = {
  styring: Ref<Kartstyring>
  // vis: «Vis n dropp» ble trykket, og arket på mobil skal også lukkes.
  lukk: (vis: boolean) => void
  steder: Kartsted[]
  treff: number
  // Adressen uten stedene, når noen er valgt.
  fjern: string | null
  valgt: number
}

export default function Kartvindu(p: Props) {
  const t = useTranslations("dropp.liste.kart")
  const tf = useTranslations("dropp.liste.filter")
  const dialog = useRef<HTMLDialogElement>(null)
  const fra = useRef<HTMLElement | null>(null)
  const vis = useRef(false)
  const [lastet, settLastet] = useState(false)
  const [aktiv, settAktiv] = useState<string | null>(null)

  useImperativeHandle(p.styring, () => ({
    apne: () => {
      const d = dialog.current
      if (!d || d.open) {
        return
      }
      fra.current = document.activeElement as HTMLElement | null
      vis.current = false
      settAktiv(p.steder.find((sted) => sted.valgt)?.id ?? null)
      settLastet(true)
      d.showModal()
      d.querySelector<HTMLElement>(".lukkeknapp")?.focus()
    },
  }))

  const visSted = (id: string) => settAktiv((na) => (na === id ? null : id))

  return (
    <dialog
      className="kartdialog"
      ref={dialog}
      aria-labelledby="kart-tittel"
      onClose={() => {
        p.lukk(vis.current)
        // Fokus tilbake til knappen som åpnet kartet. Lukket «Vis n dropp» også arket, går fokus dit arket gir det.
        if (!vis.current && fra.current?.isConnected) {
          fra.current.focus({ preventScroll: true })
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          e.currentTarget.close()
        }
      }}
    >
      <div className="karthode">
        <div>
          <h2 id="kart-tittel">{t("tittel")}</h2>
          <p>{t("tall", { antall: p.steder.length })}</p>
        </div>
        <button type="button" className="lukkeknapp" aria-label={t("lukk")} onClick={() => dialog.current?.close()}>
          ×
        </button>
      </div>
      <ul className="kartliste" aria-label={t("steder")}>
        {p.steder.map((sted) => {
          const apen = sted.id === aktiv
          return (
            <li
              key={sted.id}
              data-sted={sted.id}
              className={["kartsted", apen && "apen", sted.valgt && "er-valgt", !sted.dropp.length && "tom"]
                .filter(Boolean)
                .join(" ")}
            >
              <button type="button" className="stedknapp" aria-expanded={apen} onClick={() => visSted(sted.id)}>
                <span className="stednavn">{sted.navn}</span>
                <small>{tf("antallDropp", { antall: sted.dropp.length })}</small>
              </button>
              {apen && (
                <div className="stedinn">
                  {sted.dropp.length > 0 && (
                    <ul>
                      {sted.dropp.map((d) => (
                        <li key={d.handle}>
                          {d.navn} <small>{d.lapp}</small>
                        </li>
                      ))}
                    </ul>
                  )}
                  {(sted.dropp.length > 0 || sted.valgt) && (
                    <Link className={sted.valgt ? "knapp stedvalg" : "knapp lett stedvalg"} href={sted.href} scroll={false}>
                      {sted.valgt ? t("valgt", { sted: sted.navn }) : t("velg", { sted: sted.navn })}
                    </Link>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <div className="kartflate">
        {lastet && (
          <Droppkart
            steder={p.steder}
            aktiv={aktiv}
            velg={(id) => {
              visSted(id)
              document
                .querySelector(`.kartliste [data-sted="${CSS.escape(id)}"]`)
                ?.scrollIntoView({ block: "nearest" })
            }}
            klyngeord={t("klynge")}
            feil={t("feil")}
          />
        )}
      </div>
      <div className="kartfot">
        {p.valgt > 0 && p.fjern && (
          <Link className="fjernalle" href={p.fjern} scroll={false}>
            {t("fjern")}
          </Link>
        )}
        <button
          type="button"
          className="knapp"
          onClick={() => {
            vis.current = true
            dialog.current?.close()
          }}
        >
          {tf("vis", { antall: p.treff })}
        </button>
      </div>
    </dialog>
  )
}

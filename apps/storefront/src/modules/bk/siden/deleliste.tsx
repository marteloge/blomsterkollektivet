"use client"

import { ALLTID_SYNLIG, Del, FORSTE_DEL, Sidedeler, SISTE_DELER } from "@lib/bk/bondeside-typer"
import { useTranslations } from "next-intl"
import { KeyboardEvent as TastEvent, useEffect, useRef, useState } from "react"
import { dra } from "./dra"
import { Ikon } from "./ikoner"

// LISTEN over delene, i samme rekkefølge som på siden. Toppen står først, følg og selger sist, og de har en lås med
// grunnen. Delene mellom har et håndtak (dra, eller pil opp og ned), en bryter og en meny. Omtalene kan flyttes,
// men ikke skjules.

export type Rad = { status: string; tom: boolean; ulagret: boolean }

type Props = {
  deler: Sidedeler
  rader: Record<Del, Rad>
  navn: (del: Del) => string
  // Delene som er med i Pro, og om de er låst for henne (hun har ikke Pro).
  proDeler: readonly Del[]
  proLast: boolean
  oppgrader: (del: Del) => void
  aktiv: string | null
  mobil: boolean
  apne: (del: Del) => void
  veksle: (del: Del) => void
  flytt: (del: Del, til: number) => void
  se: (del: Del) => void
}

const LAST: Del[] = [FORSTE_DEL, ...SISTE_DELER]

export default function Deleliste({
  deler,
  rader,
  navn,
  proDeler,
  proLast,
  oppgrader,
  aktiv,
  mobil,
  apne,
  veksle,
  flytt,
  se,
}: Props) {
  const t = useTranslations("admin.siden")
  const liste = useRef<HTMLOListElement>(null)
  const [apenMeny, settApenMeny] = useState<Del | null>(null)
  // Etter en flytting står raden på et nytt sted. Fokus følger med, og raden blinker et øyeblikk.
  const [flyttet, settFlyttet] = useState<{ del: Del; fokus: string } | null>(null)
  const midt = deler.rekkefolge.filter((del) => !LAST.includes(del))
  const alle: Del[] = [FORSTE_DEL, ...midt, ...SISTE_DELER]

  useEffect(() => {
    if (!flyttet) {
      return
    }
    liste.current?.querySelector<HTMLElement>(`[data-id="${flyttet.del}"] ${flyttet.fokus}`)?.focus()
    const tid = setTimeout(() => settFlyttet(null), 1000)
    return () => clearTimeout(tid)
  }, [flyttet])

  // Menyen lukkes når man trykker eller går med tastaturet et annet sted.
  useEffect(() => {
    if (!apenMeny) {
      return
    }
    const utenfor = (ev: Event) => {
      const rad = liste.current?.querySelector(`[data-id="${apenMeny}"]`)
      if (rad && !rad.contains(ev.target as Node)) {
        settApenMeny(null)
      }
    }
    const escape = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.stopPropagation()
        settApenMeny(null)
        liste.current?.querySelector<HTMLElement>(`[data-id="${apenMeny}"] .menyknapp`)?.focus()
      }
    }
    document.addEventListener("pointerdown", utenfor)
    document.addEventListener("focusin", utenfor)
    document.addEventListener("keydown", escape, true)
    // Første valg i menyen får fokus når den åpnes.
    liste.current?.querySelector<HTMLElement>(`[data-id="${apenMeny}"] .meny button:not(:disabled)`)?.focus()
    return () => {
      document.removeEventListener("pointerdown", utenfor)
      document.removeEventListener("focusin", utenfor)
      document.removeEventListener("keydown", escape, true)
    }
  }, [apenMeny])

  const flyttTil = (del: Del, til: number, fokus: string) => {
    const fra = midt.indexOf(del)
    const ny = Math.max(0, Math.min(midt.length - 1, til))
    if (fra < 0 || fra === ny) {
      return
    }
    settFlyttet({ del, fokus })
    flytt(del, ny)
  }

  const handtakTast = (del: Del) => (ev: TastEvent) => {
    if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
      ev.preventDefault()
      flyttTil(del, midt.indexOf(del) + (ev.key === "ArrowUp" ? -1 : 1), ".handtak")
    }
  }

  const menyTast = (ev: TastEvent<HTMLDivElement>) => {
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") {
      return
    }
    ev.preventDefault()
    const knapper = [...ev.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")]
    const i = knapper.indexOf(document.activeElement as HTMLButtonElement)
    knapper[(i + (ev.key === "ArrowDown" ? 1 : -1) + knapper.length) % knapper.length]?.focus()
  }

  const startDra = (ev: React.PointerEvent<HTMLButtonElement>) => {
    const rader = [...(liste.current?.querySelectorAll<HTMLElement>(".del") ?? [])].filter((r) =>
      midt.includes(r.dataset.id as Del)
    )
    const kort = ev.currentTarget.closest<HTMLElement>(".del")!
    dra({
      ev: ev.nativeEvent,
      handtak: ev.currentTarget,
      kort,
      alle: rader,
      sidelengs: false,
      rullbar: mobil ? null : kort.closest<HTMLElement>(".venstre"),
      slipp: (fra, til) => flyttTil(midt[fra], til, ".handtak"),
    })
  }

  return (
    <ol className="deler" ref={liste} aria-labelledby="siden-delertittel">
      {alle.map((del, i) => {
        const rad = rader[del]
        const last = LAST.includes(del)
        const pro = proDeler.includes(del)
        const laastPro = pro && proLast
        const skjult = deler.skjult.includes(del)
        const plass = midt.indexOf(del)
        const meny = (
          <>
            <button
              type="button"
              className="menyknapp"
              aria-haspopup="menu"
              aria-expanded={apenMeny === del}
              aria-label={t("liste.mer", { del: navn(del) })}
              onClick={() => settApenMeny(apenMeny === del ? null : del)}
            >
              ⋯
            </button>
            <div className="meny" role="menu" aria-label={navn(del)} hidden={apenMeny !== del} onKeyDown={menyTast}>
              <button
                type="button"
                role="menuitem"
                disabled={plass === 0}
                onClick={() => {
                  settApenMeny(null)
                  flyttTil(del, plass - 1, ".menyknapp")
                }}
              >
                <Ikon.opp />
                {t("liste.flyttOpp")}
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={plass === midt.length - 1}
                onClick={() => {
                  settApenMeny(null)
                  flyttTil(del, plass + 1, ".menyknapp")
                }}
              >
                <Ikon.ned />
                {t("liste.flyttNed")}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  settApenMeny(null)
                  se(del)
                }}
              >
                <Ikon.oye />
                {t("liste.se")}
              </button>
            </div>
          </>
        )
        return (
          <li
            key={del}
            data-id={del}
            className={`del${skjult ? " skjult" : ""}${aktiv === del ? " aktiv" : ""}${flyttet?.del === del ? " flyttet" : ""}`}
          >
            {last ? (
              <span className="las" tabIndex={0} role="img" aria-label={t("liste.last", { grunn: t(`las.${del}`) })}>
                <Ikon.las />
                <span className="grunn" aria-hidden="true">
                  {t(`las.${del}`)}
                </span>
              </span>
            ) : (
              <button
                type="button"
                className="handtak"
                aria-label={t("liste.handtak", { del: navn(del) })}
                aria-describedby={`siden-plass-${del}`}
                onKeyDown={handtakTast(del)}
                onPointerDown={startDra}
              >
                <Ikon.handtak />
              </button>
            )}
            <button
              type="button"
              className="delknapp"
              aria-describedby={`siden-status-${del}`}
              onClick={() => (laastPro ? oppgrader(del) : apne(del))}
            >
              <b>
                {navn(del)}
                {pro ? <span className="promerke">Pro</span> : null}
              </b>
              <span className={`status${rad.tom && !skjult ? " tom" : ""}`} id={`siden-status-${del}`}>
                {rad.status}
              </span>
              <span className="visuelt-skjult" id={`siden-plass-${del}`}>
                {t("liste.plass", { plass: i + 1, antall: alle.length })}
              </span>
              {rad.ulagret ? <span className="ulagret">{t("ulagret")}</span> : null}
            </button>
            {last ? (
              <>
                <span className="alltid">{t("liste.alltid")}</span>
                <span />
              </>
            ) : laastPro ? (
              <>
                <button type="button" className="laasopp" onClick={() => oppgrader(del)}>
                  <Ikon.las />
                  {t("liste.lasOpp")}
                </button>
                <span />
              </>
            ) : ALLTID_SYNLIG.includes(del) ? (
              <>
                <span className="alltid" title={t("las.omtaler")}>
                  {t("liste.alltid")}
                </span>
                {meny}
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="bryter"
                  role="switch"
                  aria-checked={!skjult}
                  aria-label={t("liste.vis", { del: navn(del) })}
                  onClick={() => veksle(del)}
                >
                  <span className="spor" />
                  <span className="tekst" aria-hidden="true">
                    {skjult ? t("liste.skjult") : t("liste.vises")}
                  </span>
                </button>
                {meny}
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
}

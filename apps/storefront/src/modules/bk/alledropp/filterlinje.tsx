"use client"

import { useTranslations } from "next-intl"
import Link from "next/link"
import { KeyboardEvent, PointerEvent, useEffect, useRef, useState, useSyncExternalStore } from "react"
import Kartvindu, { Kartstyring } from "./kartvindu"
import type { Gruppe, Kartsted, Valg, Valggruppe } from "./utvalg"

// FILTERLINJEN øverst på «Alle dropp» (design/runde17/dropp-ny-mal.js og dropp-ny.js): Sted med Kart, Kategori
// (livssyklus og bruk), Blomst og Farge som nedtrekkslister med avkrysning, og de valgte som piller under.
// Hvert valg er en lenke med hele adressen, så alt virker uten JavaScript: listene er <details>, og siden lages på
// serveren med utvalget fra adressen. Med JavaScript byttes bare innholdet (next/link), og tilbakeknappen virker.
// Det skriptet legger til: piltaster, Esc og klikk utenfor i listene, søk i lange lister, kartet, og arket nedenfra
// på mobil, der linjen øverst bare har de valgte.

export type Nedtrekksliste = {
  id: "sted" | "kategori" | "blomst" | "farge"
  deler: Valggruppe[]
  // Hvor mange som er valgt i listen, og adressen uten dem.
  valgt: number
  fjern: string
}

type Props = {
  lister: Nedtrekksliste[]
  // Gruppene i arket på mobil, i samme rekkefølge.
  grupper: Valggruppe[]
  valgte: (Valg & { gruppe: Gruppe })[]
  fjernAlle: string
  treff: number
  alle: number
  kart: Kartsted[] | null
}

// Søk i listen når den har flere enn sju valg.
const SOK_FRA = 7

// Sant i nettleseren etter hydrering, usant på serveren.
const ingenEndring = () => () => {}

function Prikk({ hex }: { hex: string | null }) {
  return hex ? <i className="fargeprikk" style={{ background: hex }} aria-hidden="true" /> : null
}

// Et valg som rad i en nedtrekksliste. Et valg som gir null dropp med de andre valgene, kan ikke velges.
function Listevalg({ v }: { v: Valg }) {
  const t = useTranslations("dropp.liste.filter")
  const innhold = (
    <>
      <i className="avkryss" aria-hidden="true" />
      <Prikk hex={v.hex} />
      <span className="vnavn">{v.navn}</span>
      <small>
        {v.antall}
        <span className="skjult"> {t("droppord", { antall: v.antall })}</span>
      </small>
    </>
  )
  if (!v.valgt && v.antall === 0) {
    return (
      <span className="listevalg av" aria-disabled="true" data-sok={v.navn.toLowerCase()}>
        {innhold}
      </span>
    )
  }
  return (
    <Link
      className="listevalg"
      href={v.href}
      scroll={false}
      aria-current={v.valgt ? "true" : undefined}
      data-sok={v.navn.toLowerCase()}
    >
      {innhold}
    </Link>
  )
}

// Et valg som pille, i arket på mobil.
function Valgpille({ v }: { v: Valg }) {
  const t = useTranslations("dropp.liste.filter")
  const innhold = (
    <>
      <Prikk hex={v.hex} />
      <span className="vnavn">{v.navn}</span>
      <small>
        {v.antall}
        <span className="skjult"> {t("droppord", { antall: v.antall })}</span>
      </small>
    </>
  )
  return !v.valgt && v.antall === 0 ? (
    <span className="valgpille av" aria-disabled="true">
      {innhold}
    </span>
  ) : (
    <Link className="valgpille" href={v.href} scroll={false} aria-current={v.valgt ? "true" : undefined}>
      {innhold}
    </Link>
  )
}

function Nedtrekk({ liste, js, kart }: { liste: Nedtrekksliste; js: boolean; kart: React.ReactNode }) {
  const t = useTranslations("dropp.liste.filter")
  const [sok, settSok] = useState("")
  const navn = t(liste.id)
  const antallValg = liste.deler.reduce((sum, del) => sum + del.valg.length, 0)
  const medSok = js && (liste.id === "sted" || liste.id === "blomst") && antallValg > SOK_FRA
  const q = sok.trim().toLowerCase()
  const synlige = liste.deler.flatMap((del) => del.valg).filter((v) => !q || v.navn.toLowerCase().includes(q))

  // Piltastene flytter mellom valgene, Home og End går til første og siste. Pil ned på knappen åpner listen.
  const taster = (e: KeyboardEvent<HTMLDetailsElement>) => {
    const d = e.currentTarget
    const rader = [...d.querySelectorAll<HTMLElement>("a.listevalg")]
    const felt = d.querySelector<HTMLElement>(".popsok")
    if (e.target instanceof HTMLElement && e.target.matches("summary")) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault()
        d.open = true
        ;(e.key === "ArrowUp" ? rader.at(-1) : (felt ?? rader[0]))?.focus()
      }
      return
    }
    const i = rader.indexOf(e.target as HTMLElement)
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      if (e.target === felt) {
        if (e.key === "ArrowDown") {
          rader[0]?.focus()
        }
        return
      }
      const ny = e.key === "ArrowDown" ? i + 1 : i - 1
      if (ny < 0) {
        ;(felt ?? rader.at(-1))?.focus()
      } else {
        rader[ny % rader.length]?.focus()
      }
    } else if ((e.key === "Home" || e.key === "End") && i >= 0) {
      e.preventDefault()
      ;(e.key === "Home" ? rader[0] : rader.at(-1))?.focus()
    } else if (e.key === " " && i >= 0) {
      e.preventDefault()
      rader[i].click()
    }
  }

  const deler = liste.deler.map((del) => ({
    ...del,
    valg: del.valg.filter((v) => !q || v.navn.toLowerCase().includes(q)),
  }))

  return (
    <div className={`fgruppe g-${liste.id}`}>
      <details className={`nedtrekk n-${liste.id}`} name="alledropp-filter" onKeyDown={taster}>
        <summary className="valgpille nedknapp">
          {navn}
          {liste.valgt > 0 && (
            <b className="valgmerke">
              <span className="skjult">, </span>
              {liste.valgt}
              <span className="skjult"> {t("valgt", { antall: liste.valgt })}</span>
            </b>
          )}
          <i className="vinkel" aria-hidden="true" />
        </summary>
        <div className="pop">
          {medSok && (
            <input
              type="search"
              className="popsok"
              placeholder={t(`sok.${liste.id}`)}
              aria-label={t(`sok.${liste.id}`)}
              autoComplete="off"
              value={sok}
              onChange={(e) => settSok(e.target.value)}
            />
          )}
          {deler.map((del) =>
            del.valg.length ? (
              <div className="popdel" key={del.gruppe}>
                {liste.deler.length > 1 && (
                  <p className="poptittel" id={`poptittel-${del.gruppe}`}>
                    {t(del.gruppe)}
                  </p>
                )}
                <ul
                  className="poprader"
                  aria-label={liste.deler.length > 1 ? undefined : navn}
                  aria-labelledby={liste.deler.length > 1 ? `poptittel-${del.gruppe}` : undefined}
                >
                  {del.valg.map((v) => (
                    <li key={v.id}>
                      <Listevalg v={v} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null
          )}
          {!synlige.length && (
            <p className="poptom" role="status">
              {t("ingenTreff")}
            </p>
          )}
          {liste.valgt > 0 && (
            <Link className="popfjern" href={liste.fjern} scroll={false}>
              {t("fjern")}
            </Link>
          )}
        </div>
      </details>
      {kart}
    </div>
  )
}

export default function Filterlinje(p: Props) {
  const t = useTranslations("dropp.liste.filter")
  const linje = useRef<HTMLDivElement>(null)
  const ark = useRef<HTMLDialogElement>(null)
  const filterknapp = useRef<HTMLButtonElement>(null)
  const js = useSyncExternalStore(
    ingenEndring,
    () => true,
    () => false
  )
  const kart = useRef<Kartstyring>(null)
  const [arkApent, settArkApent] = useState(false)
  const [dra, settDra] = useState(0)
  const start = useRef<number | null>(null)

  // Én liste åpen om gangen (name på <details>), og Esc, klikk utenfor og fokus ut lukker den.
  useEffect(() => {
    const flate = linje.current
    if (!flate) {
      return
    }
    const lukk = (unntak?: Node | null) =>
      flate.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((d) => {
        if (!unntak || !d.contains(unntak)) {
          d.open = false
        }
      })
    const klikk = (e: MouseEvent) => {
      if (e.target instanceof Node && e.target.isConnected) {
        lukk(e.target)
      }
    }
    const tast = (e: globalThis.KeyboardEvent) => {
      const apen = flate.querySelector<HTMLDetailsElement>("details[open]")
      if (e.key === "Escape" && apen) {
        apen.open = false
        apen.querySelector("summary")?.focus()
      }
    }
    const ut = (e: FocusEvent) => {
      const d = (e.target as HTMLElement).closest?.("details[open]")
      if (d && e.relatedTarget instanceof Node && !d.contains(e.relatedTarget)) {
        ;(d as HTMLDetailsElement).open = false
      }
    }
    document.addEventListener("click", klikk)
    document.addEventListener("keydown", tast)
    flate.addEventListener("focusout", ut)
    return () => {
      document.removeEventListener("click", klikk)
      document.removeEventListener("keydown", tast)
      flate.removeEventListener("focusout", ut)
    }
  }, [])

  // Arket nedenfra på mobil er en modal dialog: fokus blir i den, og Esc lukker. Valgene gjelder med en gang.
  const apneArk = () => {
    ark.current?.showModal()
    settArkApent(true)
  }
  const lukkArk = () => ark.current?.close()

  // Dra ned i toppen av arket lukker det. Dra opp på linjen nederst åpner det.
  const trykk = (e: PointerEvent) => {
    start.current = e.clientY
  }
  const flytt = (e: PointerEvent<HTMLElement>, nedover: boolean) => {
    if (start.current === null) {
      return
    }
    const dy = e.clientY - start.current
    if (nedover && dy > 6) {
      e.currentTarget.setPointerCapture(e.pointerId)
      settDra(dy)
    }
  }
  const slipp = (e: PointerEvent, nedover: boolean) => {
    if (start.current === null) {
      return
    }
    const dy = e.clientY - start.current
    start.current = null
    settDra(0)
    if (nedover && dy > 80) {
      lukkArk()
    } else if (!nedover && dy < -30) {
      apneArk()
    }
  }

  const harFiltre = p.lister.length > 0
  const kartknapp = (iArk: boolean) =>
    p.kart ? (
      <button
        type="button"
        className="valgpille kartknapp"
        aria-haspopup="dialog"
        onClick={() => kart.current?.apne()}
      >
        <svg className="ikon" viewBox="0 0 20 20" aria-hidden="true">
          <path
            d="M2.5 5.5l5-2 5 2 5-2v11l-5 2-5-2-5 2z M7.5 3.5v11 M12.5 5.5v11"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        {iArk ? t("visPaKart") : t("kart")}
      </button>
    ) : null

  return (
    <div className="filterlinje" ref={linje}>
      <div className="filterrad">
        {harFiltre && (
          <div className="filtre" role="group" aria-label={t("omrade")}>
            {p.lister.map((liste) => (
              <Nedtrekk key={liste.id} liste={liste} js={js} kart={liste.id === "sted" ? kartknapp(false) : null} />
            ))}
          </div>
        )}
        <a className="pil hjelpelenke" href="#plugg">
          {t("hjelp")}
        </a>
      </div>
      {p.valgte.length > 0 && (
        <div className="valgte">
          <p className="treffantall">{t("treff", { antall: p.treff, alle: p.alle })}</p>
          {p.valgte.map((v) => (
            <Link
              key={`${v.gruppe}:${v.id}`}
              className="valgtpille"
              href={v.href}
              scroll={false}
              aria-label={t("fjernValg", { navn: v.navn })}
            >
              <Prikk hex={v.hex} />
              {v.navn}
              <i className="kryss" aria-hidden="true" />
            </Link>
          ))}
          <Link className="fjernalle" href={p.fjernAlle} scroll={false}>
            {t("fjernAlle")}
          </Link>
        </div>
      )}

      {harFiltre && (
        <>
          <div className="mobillinje" onPointerDown={trykk} onPointerUp={(e) => slipp(e, false)}>
            <button
              type="button"
              className="filterknapp"
              ref={filterknapp}
              aria-haspopup="dialog"
              aria-expanded={arkApent}
              onClick={apneArk}
            >
              <i className="grep" aria-hidden="true" />
              <span>{p.valgte.length ? t("filtreValgt", { antall: p.valgte.length }) : t("omrade")}</span>
            </button>
            <span className="mtall">{t("antallDropp", { antall: p.treff })}</span>
          </div>
          <dialog
            className="filterark"
            ref={ark}
            aria-labelledby="filterark-tittel"
            style={dra ? { translate: `0 ${dra}px`, transition: "none" } : undefined}
            onClose={() => {
              settArkApent(false)
              filterknapp.current?.focus({ preventScroll: true })
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                lukkArk()
              }
            }}
          >
            <div
              className="arkhode"
              onPointerDown={trykk}
              onPointerMove={(e) => flytt(e, true)}
              onPointerUp={(e) => slipp(e, true)}
              onPointerCancel={() => {
                start.current = null
                settDra(0)
              }}
            >
              <i className="grep" aria-hidden="true" />
              <h2 id="filterark-tittel">{t("omrade")}</h2>
              <button type="button" className="lukkeknapp" aria-label={t("skjulFiltre")} onClick={lukkArk}>
                ×
              </button>
            </div>
            <div className="arkinnhold">
              {p.grupper.map((gruppe) => (
                <div className="agruppe" role="group" aria-labelledby={`agruppe-${gruppe.gruppe}`} key={gruppe.gruppe}>
                  <p className="atittel" id={`agruppe-${gruppe.gruppe}`}>
                    {t(gruppe.gruppe)}
                  </p>
                  <div className="avalg">
                    {gruppe.valg.map((v) => (
                      <Valgpille key={v.id} v={v} />
                    ))}
                  </div>
                  {gruppe.gruppe === "sted" && kartknapp(true)}
                </div>
              ))}
            </div>
            <div className="arkfot">
              {p.valgte.length > 0 && (
                <Link className="fjernalle" href={p.fjernAlle} scroll={false}>
                  {t("fjernAlle")}
                </Link>
              )}
              <button type="button" className="knapp vis" onClick={lukkArk}>
                {t("vis", { antall: p.treff })}
              </button>
            </div>
          </dialog>
        </>
      )}
      {p.kart && (
        <Kartvindu
          styring={kart}
          lukk={(vis) => {
            if (vis) {
              lukkArk()
            }
          }}
          steder={p.kart}
          treff={p.treff}
          fjern={p.lister.find((liste) => liste.id === "sted")?.fjern ?? null}
          valgt={p.lister.find((liste) => liste.id === "sted")?.valgt ?? 0}
        />
      )}
    </div>
  )
}

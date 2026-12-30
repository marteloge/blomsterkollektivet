"use client"

import type { Dyrkersort } from "@lib/bk/forside"
import { sortadresse } from "@lib/bk/nettsted"
import { fargeord } from "@modules/bk/bibliotek/tekster"
import { useFormatter, useLocale, useTranslations } from "next-intl"
import {
  CSSProperties,
  PointerEvent,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { useBukett } from "./bukett"
import Sortpanel from "./sortpanel"

// HVEM DYRKER FAVORITTEN DIN? Sortene som en klynge blomsterhoder, og panelet for sorten man velger, med bøndene
// som dyrker den. Fra design/runde14: favoritt2-1.html («Klyngen gir plass») på stor skjerm og arket fra
// bunnen (favoritt-mobil-a.html) på mobil. Overgangen inn i klyngen er bukett.ts, panelet er sortpanel.tsx.
// Søket og fargevalgene over klyngen gikk ut 2026-12-30 (Marte: «bare ha tittel på venstre side og en link»): søk og
// filter står i plantebiblioteket, som overskriften lenker til. Uten skript er hodene lenker til sortsiden.
// sorter: bare sortene med blomsterhode, i rekkefølgen fra Medusa (de som noen dyrker, først).
//
// Ingenting er valgt fra start (Marte 2026-12-27): klyngen står i full bredde. Velger man en blomst, krymper klyngen mot
// venstre med bare transform, og panelet glir inn fra høyre. Klyngen beholder radene sine, så den blir aldri høyere, og
// plassen under har en fast minstehøyde (forside.css). Innholdet under kapitlet flytter seg derfor aldri.

// Høyst så mange hoder per rad i full bredde. Radene blir like lange: 13 blir 7 og 6, 60 blir sju rader med ni.
const MAKS_PER_RAD = 9
// De tre sortene som står samlet midt i klyngen før buketten åpner seg (bukett.ts). Til 2026-12-29 nikket de også i
// knappen i toppen.
const MIDTHODER = ["lavender-scoop", "candy-scoop", "banana-scoop"]
const SMAL = "(max-width: 900px)"
const ROLIG = "(prefers-reduced-motion: reduce)"
// Mellomrommet mellom klyngen og panelet når klyngen har krympet.
const MELLOMROM = 40
const ingenEndring = () => () => undefined

export default function HvemDyrker({ sorter }: { sorter: Dyrkersort[] }) {
  const t = useTranslations("forside.planter")
  const tb = useTranslations("bibliotek")
  const format = useFormatter()
  const sprak = useLocale()
  const [valgt, settValgt] = useState("")
  // Sorten panelet viser. Står igjen når panelet lukkes, så innholdet ikke forsvinner mens det glir ut.
  const [vist, settVist] = useState("")
  // Hvilken vei bildet i panelet glir inn når man blar (sortpanel.tsx).
  const [glir, settGlir] = useState("")
  // Hodet som sist hadde fokus. Klyngen er ett stopp for Tab: det valgte hodet, ellers dette, ellers det første.
  const [aktiv, settAktiv] = useState("")
  const [status, settStatus] = useState("")
  // Hodene er lenker til sortsiden til skriptet er i gang. Da blir de knapper som åpner panelet.
  const klar = useSyncExternalStore(ingenEndring, () => true, () => false)
  const panelId = useId()
  const klynge = useRef<HTMLUListElement>(null)
  const inn = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const bilde = useRef<HTMLImageElement>(null)
  const forrigeKnapp = useRef<HTMLButtonElement>(null)
  const nesteKnapp = useRef<HTMLButtonElement>(null)
  // Hvor hodet man trykket på sto, så det kan fly inn i panelet når det er tegnet.
  const flyFra = useRef<DOMRect | null>(null)
  const forrigeValgt = useRef(valgt)
  const dra = useRef<{ y: number; dy: number } | null>(null)

  useBukett(klynge)

  // De tre i midten. Finnes ikke alle tre blant sortene, brukes de tre første.
  const midthoder = useMemo(
    () =>
      MIDTHODER.every((handle) => sorter.some((sort) => sort.handle === handle))
        ? MIDTHODER
        : sorter.slice(0, 3).map((sort) => sort.handle),
    [sorter]
  )
  const perRad = Math.ceil(sorter.length / Math.ceil(sorter.length / MAKS_PER_RAD))

  const nr = sorter.findIndex((sort) => sort.handle === valgt)
  const nabo = (retning: number) => (nr >= 0 ? sorter[nr + retning] : retning > 0 ? sorter[0] : sorter.at(-1))
  const tabbar = (sorter.find((sort) => sort.handle === (valgt || aktiv)) ?? sorter[0])?.handle
  const hode = (handle: string) => klynge.current?.querySelector<HTMLElement>(`[data-sort="${CSS.escape(handle)}"]`)

  const velg = (handle: string, kilde?: HTMLElement | null, retning = 0) => {
    if (handle === valgt && !retning) {
      lukk()
      return
    }
    const sort = sorter.find((s) => s.handle === handle)
    if (!sort) {
      return
    }
    flyFra.current =
      kilde && !matchMedia(SMAL).matches && !matchMedia(ROLIG).matches
        ? (kilde.querySelector("img")?.getBoundingClientRect() ?? null)
        : null
    settGlir(retning > 0 ? "fra-hoyre" : retning < 0 ? "fra-venstre" : "")
    settValgt(handle)
    settVist(handle)
    settAktiv(handle)
    // Statuslinjen sier hva som ble valgt og hvem som dyrker det, ikke hele panelet.
    const bonder = new Intl.ListFormat(sprak, { type: "conjunction" }).format(sort.bonder.map((bonde) => bonde.merke))
    settStatus(
      `${t("valgt", { navn: sort.fullt_navn })} ${sort.bonder.length ? t("dyrkesAvNavn", { bonder }) : `${t("ingenDyrker")}.`}`
    )
  }

  // Lukker panelet. Sto fokus i panelet, går det tilbake til hodet, så man står der man var i klyngen.
  const lukk = (fokus = true) => {
    if (!valgt) {
      return
    }
    const inni = panel.current?.contains(document.activeElement)
    settValgt("")
    settStatus(t("lukket"))
    if (fokus && inni) {
      hode(valgt)?.focus({ preventScroll: true })
    }
  }

  const bla = (retning: number) => {
    const neste = nabo(retning)
    if (!neste) {
      return
    }
    const fraHode = document.activeElement?.closest(".treffliste")
    velg(neste.handle, null, retning)
    if (fraHode) {
      hode(neste.handle)?.focus({ preventScroll: true })
    }
    // Ved første eller siste blomst slås pilen man står på, av. Da flyttes fokus til den andre, eller til hodet hvis
    // det bare er én sort og begge pilene slås av.
    const forst = sorter.indexOf(neste) === 0
    const sist = sorter.indexOf(neste) === sorter.length - 1
    const pa = document.activeElement
    const til =
      pa === forrigeKnapp.current && forst
        ? sist
          ? hode(neste.handle)
          : nesteKnapp.current
        : pa === nesteKnapp.current && sist
          ? forst
            ? hode(neste.handle)
            : forrigeKnapp.current
          : null
    til?.focus()
  }

  // TASTATURET: Esc lukker. Piltastene blar når panelet er åpent, og flytter fokus mellom hodene når det er lukket.
  // Ikke i søkefeltet, der flytter de markøren.
  const tast = useEffectEvent((e: KeyboardEvent) => {
    const mal = e.target as HTMLElement
    if (e.key === "Escape" && valgt) {
      lukk()
      return
    }
    if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || mal.closest?.("input, textarea, select")) {
      return
    }
    const retning = e.key === "ArrowLeft" ? -1 : 1
    const paHode = mal.closest?.<HTMLElement>(".treffliste .treff")
    if (valgt && (paHode || mal === document.body || inn.current?.contains(mal))) {
      e.preventDefault()
      bla(retning)
    } else if (paHode) {
      e.preventDefault()
      const neste = sorter[sorter.findIndex((sort) => sort.handle === paHode.dataset.sort) + retning]
      if (neste) {
        hode(neste.handle)?.focus()
      }
    }
  })
  useEffect(() => {
    const lytt = (e: KeyboardEvent) => tast(e)
    document.addEventListener("keydown", lytt)
    return () => document.removeEventListener("keydown", lytt)
  }, [])

  // KLYNGEN GIR PLASS (stor skjerm): hvor hvert hode står i klyngen (--lx, --ly, --x), hvor mye klyngen skal krympe for
  // at panelet skal få plass (--k), og hvor langt den skal flytte seg mot venstre (--tx). offsetLeft og offsetTop tar
  // ikke med transform, så målet stemmer også mens panelet er åpent. Måles når sortene endrer seg, og når bredden
  // endrer seg (ResizeObserver, høyst én gang per bilderute). --pb er bredden på panelet, satt i forside.css.
  const sortNokkel = sorter.map((sort) => sort.handle).join(" ")
  useLayoutEffect(() => {
    const ul = klynge.current
    const flate = inn.current
    if (!ul || !flate) {
      return
    }
    let ramme = 0
    const mal = () => {
      ramme = 0
      const bredde = ul.offsetWidth
      if (!bredde) {
        return
      }
      for (const li of ul.children as HTMLCollectionOf<HTMLElement>) {
        li.style.setProperty("--lx", `${li.offsetLeft}px`)
        li.style.setProperty("--ly", `${li.offsetTop}px`)
        li.style.setProperty("--x", ((li.offsetLeft + li.offsetWidth / 2) / bredde).toFixed(3))
      }
      const pb = parseFloat(getComputedStyle(flate).getPropertyValue("--pb")) || 0
      ul.style.setProperty("--k", Math.min(1, (flate.clientWidth - pb - MELLOMROM) / bredde).toFixed(4))
      ul.style.setProperty("--tx", `${-ul.offsetLeft}px`)
    }
    mal()
    const ro = new ResizeObserver(() => {
      if (!ramme) {
        ramme = requestAnimationFrame(mal)
      }
    })
    ro.observe(flate)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(ramme)
    }
  }, [sortNokkel])

  // NÅR EN BLOMST ER VALGT. Stor skjerm: en kopi av hodet flyr fra klyngen inn i panelet og blir bildet der (bare
  // transform). Mobil: siden rulles bare så mye at klyngen, eller i det minste hodet, står over arket.
  // Sammenligner med forrige valg, så ingenting skjer når React kjører effekten på nytt uten at valget er endret.
  useLayoutEffect(() => {
    const forrige = forrigeValgt.current
    forrigeValgt.current = valgt
    const fra = flyFra.current
    flyFra.current = null
    if (!valgt || valgt === forrige) {
      return
    }
    const kilde = hode(valgt)
    const ul = klynge.current
    const p = panel.current
    if (!kilde || !ul || !p) {
      return
    }
    if (matchMedia(SMAL).matches) {
      const ramme = requestAnimationFrame(() => {
        const k = ul.getBoundingClientRect()
        const h = kilde.getBoundingClientRect()
        const grense = innerHeight - p.offsetHeight - 8
        let dy = k.bottom > grense ? Math.min(k.bottom - grense, k.top - 64) : 0
        if (h.bottom - dy > grense) {
          dy = h.bottom - grense
        }
        if (dy > 4) {
          scrollBy({ top: dy, behavior: matchMedia(ROLIG).matches ? "instant" : "smooth" })
        }
      })
      return () => cancelAnimationFrame(ramme)
    }
    const mal = bilde.current
    if (!fra || !mal) {
      return
    }
    // Panelet har nettopp begynt å gli inn. Der det ender, er der det står nå minus det det er flyttet.
    const flytt = getComputedStyle(p).transform
    const m = new DOMMatrixReadOnly(flytt === "none" ? undefined : flytt)
    const til = mal.getBoundingClientRect()
    const dx = til.left - m.e - fra.left
    const dy = til.top - m.f - fra.top
    const s = til.width / fra.width
    const kopi = document.createElement("img")
    kopi.src = mal.currentSrc || mal.src
    kopi.alt = ""
    // Kopien ligger utenfor .forside, så stilen står her og ikke i forside.css.
    Object.assign(kopi.style, {
      position: "fixed",
      zIndex: "45",
      left: `${fra.left}px`,
      top: `${fra.top}px`,
      width: `${fra.width}px`,
      height: `${fra.height}px`,
      margin: "0",
      objectFit: "contain",
      transformOrigin: "0 0",
      pointerEvents: "none",
    })
    document.body.append(kopi)
    kilde.classList.add("flyr-ut")
    mal.classList.add("venter-pa-hodet")
    const fly = kopi.animate(
      [
        { transform: "none" },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 30}px) scale(${1 + (s - 1) * 0.6}) rotate(-5deg)`, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${s})` },
      ],
      { duration: 600, easing: "cubic-bezier(.3, .7, .25, 1)" }
    )
    const rydd = () => {
      kopi.remove()
      kilde.classList.remove("flyr-ut")
      mal.classList.remove("venter-pa-hodet")
    }
    fly.onfinish = rydd
    return () => {
      fly.cancel()
      rydd()
    }
  }, [valgt])

  // Mobil: arket lukkes når klyngen er rullet ut av skjermen, så det ikke blir liggende over neste kapittel.
  const apen = valgt !== ""
  const utAvSyne = useEffectEvent(() => {
    if (matchMedia(SMAL).matches) {
      lukk(false)
    }
  })
  useEffect(() => {
    const ul = klynge.current
    if (!apen || !ul) {
      return
    }
    const ser = new IntersectionObserver(([treff]) => {
      if (!treff.isIntersecting) {
        utAvSyne()
      }
    })
    ser.observe(ul)
    return () => ser.disconnect()
  }, [apen])

  // Mobil: dra arket ned i håndtaket for å lukke det. Flytter arket rett i DOM-en, så React ikke tegner på nytt for
  // hver bevegelse.
  const draArket = {
    ned: (e: PointerEvent<HTMLElement>) => {
      dra.current = { y: e.clientY, dy: 0 }
      e.currentTarget.setPointerCapture(e.pointerId)
      panel.current?.classList.add("drar")
    },
    flytt: (e: PointerEvent<HTMLElement>) => {
      if (dra.current) {
        dra.current.dy = Math.max(0, e.clientY - dra.current.y)
        panel.current?.style.setProperty("--dra", `${dra.current.dy}px`)
      }
    },
    slipp: () => {
      const langt = (dra.current?.dy ?? 0) > 70
      dra.current = null
      panel.current?.classList.remove("drar")
      panel.current?.style.removeProperty("--dra")
      if (langt) {
        lukk()
      }
    },
  }

  return (
    <div className="bibliotek">
      <div className={valgt ? "bibliotekinn harvalg" : "bibliotekinn"} ref={inn}>
        <div className="treffdel">
          <ul className="treffliste" ref={klynge} style={{ "--per-bred": perRad } as CSSProperties}>
            {sorter.map((sort) => (
              <li
                key={sort.handle}
                data-midt={midthoder.includes(sort.handle) ? midthoder.indexOf(sort.handle) : undefined}
              >
                {/* Uten skript en lenke til sortsiden. Med skript en knapp som åpner panelet. Ctrl- og cmd-klikk
                    åpner fortsatt sortsiden i en ny fane. */}
                <a
                  className="treff"
                  href={sortadresse(sort.slekt.handle, sort.handle)}
                  data-sort={sort.handle}
                  role={klar ? "button" : undefined}
                  aria-pressed={klar ? sort.handle === valgt : undefined}
                  aria-controls={klar ? panelId : undefined}
                  tabIndex={klar ? (sort.handle === tabbar ? 0 : -1) : undefined}
                  onFocus={() => settAktiv(sort.handle)}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault()
                      velg(sort.handle, e.currentTarget)
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === " ") {
                      e.preventDefault()
                      velg(sort.handle, e.currentTarget)
                    }
                  }}
                >
                  {/* Lastes med siden (ikke lazy), så buketten ikke åpner seg med tomme plasser. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sort.portrett!} alt="" fetchPriority="low" />
                  <b>{sort.fullt_navn}</b>
                  {fargeord(tb, format, sort) && <span>{fargeord(tb, format, sort)}</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Sortpanel
          id={panelId}
          sort={sorter.find((sort) => sort.handle === vist)}
          teller={nr >= 0 ? t("teller", { nr: nr + 1, antall: sorter.length }) : t("antall", { antall: sorter.length })}
          glir={glir}
          apen={apen}
          panel={panel}
          bilde={bilde}
          forrige={forrigeKnapp}
          neste={nesteKnapp}
          kanForrige={nr !== 0}
          kanNeste={nr !== sorter.length - 1}
          bla={bla}
          lukk={lukk}
          dra={draArket}
        />
      </div>
      <p className="skjult" role="status">
        {status}
      </p>
    </div>
  )
}

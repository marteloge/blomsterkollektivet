"use client"

import { Bilde, Dropp } from "@lib/bk/typer"
import { fargetekst } from "@modules/bk/bibliotek/tekster"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties, useLayoutEffect, useRef, useState } from "react"
import "styles/planflate.css"
import Planlegg, { Planlegging } from "./planlegg"
import { fellesEnhet, hoderI, sortlinjenavn, useDroppTekst } from "./vare"

// smal: under 900 px har brettet åtte plasser i bredden i stedet for seks. Samme grense som i stilarket.
type Props = { dropp: Dropp; plan: Planlegging; innlogget: boolean; smal: boolean }

// Én plass i brettet med en plugg i. nokkel er «<vare>:<nr>» for en sort og «<vare>:<pakke nr>:<nr>» for en pakke,
// så en plugg beholder plassen sin når andre kommer til eller går ut.
type Plugg = { nokkel: string; vare_id: string; pakke: boolean; navn: string; bilde: Bilde | null }

// Blomsterhodet, eller en rund flate med forbokstaven når sorten mangler bilde.
function Hode({ bilde, navn }: { bilde: Bilde | null; navn: string }) {
  return bilde ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={bilde.url} alt="" loading="lazy" />
  ) : (
    <span className="pf-utenbilde" aria-hidden="true">
      {navn.slice(0, 1)}
    </span>
  )
}

// Hodet flyr fra flisen til plassen i brettet, så man ser hvor det havner. Ikke med «mindre bevegelse», og ikke
// når plassen er utenfor skjermen.
function fly(fra: Element, til: Element) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return
  }
  const a = fra.getBoundingClientRect()
  const b = til.getBoundingClientRect()
  if (!a.width || b.bottom < 0 || b.top > innerHeight) {
    return
  }
  const bilde = fra.cloneNode(true) as HTMLElement
  bilde.className = "planflate-flyr"
  Object.assign(bilde.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` })
  document.body.append(bilde)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const s = b.height / a.height
  bilde
    .animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx}px, ${dy - 40}px) scale(${(1 + s) / 2})`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0 },
      ],
      { duration: 520, easing: "cubic-bezier(.3, .6, .3, 1)" }
    )
    .finished.finally(() => bilde.remove())
}

// PLANFLATEN (design/runde13/anbefalt/dropp.html): droppsiden før droppet åpner. Sortene som fliser til venstre og
// brettet fast til høyre (nederst på skjermen på mobil). Et trykk på en sort legger én enhet i brettet (sort.enhet
// plugger, for Medusa godtar bare hele enheter), et trykk på en pakke legger i én pakke. Brettet har ingen grense: to
// rader fra start, og en rad til når det trengs. Én plass per plugg. En fylt plass er en knapp som tar ut en enhet av
// sorten eller én pakke. Ingen priser før droppet åpner. Under brettet: «Lagre brettet» (planlegg.tsx).
export default function Planflate({ dropp, plan, innlogget, smal }: Props) {
  const { t } = useDroppTekst()
  const tb = useTranslations("bibliotek")
  const format = useFormatter()
  const { antall, endre } = plan
  const brett = useRef<HTMLDivElement>(null)
  const sorter = useRef<HTMLUListElement>(null)
  // Nøklene (eller begynnelsen på dem) til pluggene som nettopp kom. Bare de spretter inn: plasser som alt stod der,
  // får ikke klassen, så de spretter ikke på nytt.
  const [nye, setNye] = useState<string[]>([])
  // Det som skal skje når brettet er tegnet: hodet som skal fly, eller plassen som skal få fokus etter at en plugg ble
  // tatt ut.
  const etter = useRef<{ fly?: { fra: Element; til: string }; fokus?: number }>({})

  const plugger: Plugg[] = Object.entries(antall).flatMap(([vare_id, n]) => {
    const sort = dropp.sorter.find((s) => s.id === vare_id)
    if (sort) {
      return Array.from({ length: n }, (_, i) => ({
        nokkel: `${vare_id}:${i}`,
        vare_id,
        pakke: false,
        navn: sortlinjenavn(dropp, sort),
        bilde: sort.portrett,
      }))
    }
    const pakke = dropp.pakker.find((p) => p.id === vare_id)
    if (!pakke) {
      return []
    }
    const hoder = hoderI(dropp, pakke)
    return Array.from({ length: n }, (_, k) =>
      hoder.map((hode, i) => ({ nokkel: `${vare_id}:${k}:${i}`, vare_id, pakke: true, navn: pakke.navn, bilde: hode.portrett }))
    ).flat()
  })
  const n = plugger.length
  const rad = smal ? 8 : 6
  const plasser = Math.max(2 * rad, Math.ceil((n + 1) / rad) * rad)
  const iBrettet = (vare_id: string) => plugger.filter((p) => p.vare_id === vare_id).length

  useLayoutEffect(() => {
    const { fly: flyr, fokus } = etter.current
    etter.current = {}
    // På mobil er brettet lavt og ruller i seg selv. Plassen det gjelder, rulles fram, så pluggen ikke havner i en
    // rad som ikke synes. Siden ellers står stille.
    const visIBrettet = (plass: Element) => {
      const boks = brett.current
      if (!boks) {
        return
      }
      const p = plass.getBoundingClientRect()
      const b = boks.getBoundingClientRect()
      if (p.top < b.top || p.bottom > b.bottom) {
        boks.scrollTop += p.top - b.top - (b.height - p.height) / 2
      }
    }
    if (flyr) {
      const til = brett.current?.querySelector(`[data-nokkel="${CSS.escape(flyr.til)}"]`)
      if (til) {
        visIBrettet(til)
        fly(flyr.fra, til)
      }
    }
    // Fokus blir i brettet: på plassen som rykket opp, eller den før. Er brettet tomt, går det til første sort.
    if (fokus !== undefined) {
      const knapper = brett.current?.querySelectorAll<HTMLButtonElement>("button") ?? []
      const iBrett = knapper[Math.min(fokus, knapper.length - 1)]
      if (iBrett) {
        visIBrettet(iBrett)
      }
      const neste = iBrett ?? sorter.current?.querySelector("button")
      neste?.focus({ preventScroll: true })
    }
  }, [antall])

  const leggTil = (vare_id: string, mer: number, fra: Element | null, nokler: string[]) => {
    setNye(nokler)
    if (fra && nokler[0]) {
      etter.current.fly = { fra, til: nokler[0] }
    }
    endre(vare_id, (antall[vare_id] ?? 0) + mer)
  }
  // Salgsenheten for en sort i brettet. Hver sort har sin.
  const enhetFor = (vare_id: string) => dropp.sorter.find((sort) => sort.id === vare_id)?.enhet ?? 1
  const enhet = fellesEnhet(dropp)
  const leggTilSort = (vare_id: string, fra: Element | null) => {
    const har = antall[vare_id] ?? 0
    const mer = enhetFor(vare_id)
    leggTil(vare_id, mer, fra, Array.from({ length: mer }, (_, i) => `${vare_id}:${har + i}`))
  }
  const leggTilPakke = (vare_id: string, fra: Element | null) => {
    const har = antall[vare_id] ?? 0
    leggTil(vare_id, 1, fra, [`${vare_id}:${har}:0`, `${vare_id}:${har}`])
  }
  const taUt = (plugg: Plugg, i: number) => {
    const har = antall[plugg.vare_id] ?? 0
    etter.current.fokus = i
    endre(plugg.vare_id, plugg.pakke ? har - 1 : Math.max(0, har - enhetFor(plugg.vare_id)))
  }
  const tom = () => {
    plan.tom()
    sorter.current?.querySelector("button")?.focus({ preventScroll: true })
  }
  const erNy = (nokkel: string) => nye.some((ny) => nokkel === ny || nokkel.startsWith(`${ny}:`))

  return (
    <section className="bredde planflate">
      <p className="pf-apner">
        <span className="pf-status">{t("planflate.apner")}</span>
        <span>{t("planflate.apnerTekst")}</span>
      </p>
      <div className="pf-flate">
        <div className="pf-valg">
          {enhet !== null && enhet > 1 && <p className="pf-om">{t("hyller.selges", { enhet })}</p>}
          <ul className="pf-sorter" ref={sorter} aria-label={t("planflate.sorter", { dropp: dropp.navn })}>
            {dropp.sorter.map((sort) => {
              const har = iBrettet(sort.id)
              const farge = fargetekst(tb, format, sort)
              return (
                <li key={sort.id}>
                  <button
                    type="button"
                    className="pf-sort"
                    aria-label={t("planflate.leggTil", { antall: sort.enhet, navn: sortlinjenavn(dropp, sort) })}
                    onClick={(e) => leggTilSort(sort.id, e.currentTarget.querySelector("img"))}
                  >
                    <Hode bilde={sort.portrett} navn={sort.fullt_navn} />
                    <b>{sortlinjenavn(dropp, sort)}</b>
                    {farge && <span>{farge}</span>}
                    <i className={`pf-tall${har ? " har" : ""}`} aria-hidden="true">
                      {har || "+"}
                    </i>
                  </button>
                </li>
              )
            })}
          </ul>
          {dropp.pakker.length > 0 && (
            <>
              <h2 className="pf-pakketittel">{t("hyller.ferdigePakker")}</h2>
              <ul className="pf-pakker">
                {dropp.pakker.map((pakke) => {
                  const har = antall[pakke.id] ?? 0
                  return (
                    <li key={pakke.id}>
                      <button
                        type="button"
                        className="pf-pakke"
                        aria-label={t("planflate.leggTilPakke", { navn: pakke.navn, antall: pakke.plugger })}
                        onClick={(e) => leggTilPakke(pakke.id, e.currentTarget.querySelector("img"))}
                      >
                        <span className="pf-klynge" aria-hidden="true">
                          {[...new Set(hoderI(dropp, pakke))].slice(0, 4).map((sort) => (
                            <Hode key={sort.id} bilde={sort.portrett} navn={sort.fullt_navn} />
                          ))}
                        </span>
                        <span>
                          <b>{pakke.navn}</b>
                          <span>{t("antall.plugger", { antall: pakke.plugger })}</span>
                        </span>
                        <i className={`pf-tall${har ? " har" : ""}`} aria-hidden="true">
                          {har || "+"}
                        </i>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>

        <aside className="pf-panel" aria-labelledby="pf-tittel">
          <h2 id="pf-tittel">{t("brett.tittel")}</h2>
          <div
            className="pf-brett"
            ref={brett}
            role="group"
            aria-label={t("planflate.brett", { dropp: dropp.navn })}
            style={{ "--rad": rad } as CSSProperties}
          >
            {plugger.map((plugg, i) => (
              <button
                key={plugg.nokkel}
                type="button"
                className={`pf-plass${erNy(plugg.nokkel) ? " ny" : ""}`}
                data-nokkel={plugg.nokkel}
                aria-label={
                  plugg.pakke
                    ? t("planflate.taUtPakke", { navn: plugg.navn })
                    : t("planflate.taUt", { antall: Math.min(enhetFor(plugg.vare_id), antall[plugg.vare_id]), navn: plugg.navn })
                }
                onClick={() => taUt(plugg, i)}
              >
                <Hode bilde={plugg.bilde} navn={plugg.navn} />
              </button>
            ))}
            {Array.from({ length: plasser - n }, (_, i) => (
              <span key={`tom:${i}`} className="pf-plass" aria-hidden="true" />
            ))}
          </div>
          <p className="pf-linje" aria-live="polite">
            {n ? t("planflate.linje", { antall: n }) : enhet === null ? t("planflate.tomtBlandet") : t("planflate.tomt", { antall: enhet })}
          </p>
          <Planlegg dropp={dropp} plan={plan} innlogget={innlogget} tom={tom} />
        </aside>
      </div>
    </section>
  )
}

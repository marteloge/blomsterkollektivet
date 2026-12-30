"use client"

import { CSSProperties, useRef, useState } from "react"
import { bukett } from "./bukett"

// HODENE I DROPPANELET (dropppanel.tsx), sju om gangen. Har droppet flere sorter, ligger sidene ved siden av hverandre
// i en rad som ruller vannrett og stopper på hver side. På mobil sveiper man. På PC ruller man sidelengs, eller bruker
// pilene, som kommer fram når man holder over hodene. Prikkene viser hvor man er, og går rett til en side
// (Marte 2026-12-30: «bare prikker», sveip på mobil, og «Ikke piler med strek under. Bare pilene.»).
//
// Hver side er en lenke til droppet, skjult for skjermlesere og tastatur: lenken i navnet på droppet er den de bruker,
// og sortene står som skjult tekst i panelet. Et trykk på et hode går til droppet, og et sveip blar.
// Uten skript ruller raden som før, og prikkene og pilene er skjult (dropppanel.css).

export type Hode = { navn: string; serie: string | null; url: string }

type Props = {
  sider: Hode[][]
  href: string
  ord: { forrige: string; neste: string; side: string[] }
}

const PIL = (strek: string) => (
  <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
    <path d={strek} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Hodesider({ sider, href, ord }: Props) {
  const rad = useRef<HTMLDivElement>(null)
  const [na, settNa] = useState(0)
  const gaTil = (side: number) => {
    const r = rad.current
    r?.scrollTo({
      left: side * r.clientWidth,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    })
  }
  // Formen på buketten på første side. Mobilflaten er akkurat så høy som den trenger (dropppanel.css).
  const forste = bukett(sider[0].length)

  return (
    <div className="dp-hoder" style={{ "--hb": forste.bredde, "--har": forste.form } as CSSProperties}>
      <div
        className="dp-sider"
        ref={rad}
        onScroll={(e) => settNa(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {sider.map((hoder, i) => {
          const form = bukett(hoder.length)
          return (
            <a className="dp-flate" href={href} tabIndex={-1} aria-hidden="true" key={i}>
              <span className="dp-bukett" style={{ "--b": form.bredde, "--ar": form.form } as CSSProperties}>
                {hoder.map((hode, j) => {
                  const { x, y, w, r } = form.hoder[j]
                  return (
                    <span
                      // Hodene ved kantene har navnet sitt innenfor panelet.
                      className={x < 8 ? "dp-hode dp-v" : x + w > 92 ? "dp-hode dp-h" : "dp-hode"}
                      key={j}
                      style={{ "--x": `${x}%`, "--y": `${y}%`, "--w": `${w}%`, "--r": `${r}deg` } as CSSProperties}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={hode.url} alt="" loading="lazy" decoding="async" />
                      <span className="dp-navn">
                        {hode.serie && <small>{hode.serie}</small>}
                        {hode.navn}
                      </span>
                    </span>
                  )
                })}
              </span>
            </a>
          )
        })}
      </div>
      {sider.length > 1 && (
        <>
          {/* aria-disabled, ikke disabled: pilen er borte når det ikke er flere sider den veien (dropppanel.css), men
              står igjen, dempet, mens tastaturet har fokus på den. Ellers falt fokuset ut av panelet i enden. */}
          <button
            type="button"
            className="dp-pil dp-forrige"
            aria-label={ord.forrige}
            aria-disabled={na === 0}
            onClick={() => na > 0 && gaTil(na - 1)}
          >
            {PIL("M15 5l-7 7 7 7")}
          </button>
          <button
            type="button"
            className="dp-pil dp-neste"
            aria-label={ord.neste}
            aria-disabled={na === sider.length - 1}
            onClick={() => na < sider.length - 1 && gaTil(na + 1)}
          >
            {PIL("M9 5l7 7-7 7")}
          </button>
          <p className="dp-prikker">
            {sider.map((_, i) => (
              <button
                type="button"
                key={i}
                aria-label={ord.side[i]}
                aria-current={i === na ? "true" : undefined}
                onClick={() => gaTil(i)}
              />
            ))}
          </p>
        </>
      )}
    </div>
  )
}

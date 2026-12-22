"use client"

import { useRef, useState } from "react"

// OMTALENE med filteret. Fire står først, og «Vis flere» viser resten. Filteret viser bare det som gjelder, og da står
// alle som passer. Uten JavaScript står alle.

export type Visomtale = {
  id: string
  om: string
  stjerner: number
  stjernetekst: string
  merke: string
  merkebilde: string | null
  tekst: string | null
  bilder: { src: string; alt: string }[]
  navn: string
  kilde: string
  svar: { hvem: string; tekst: string } | null
}

const FORST = 4

type Props = {
  omtaler: Visomtale[]
  filter: { om: string; tekst: string; antall: number }[]
  filtertekst: string
  flere: string
}

export default function Omtaleliste({ omtaler, filter, filtertekst, flere }: Props) {
  const [valgt, settValgt] = useState("alle")
  const [alle, settAlle] = useState(false)
  const liste = useRef<HTMLUListElement>(null)
  const passer = omtaler.filter((o) => valgt === "alle" || o.om === valgt)
  const vises = valgt === "alle" && !alle ? passer.slice(0, FORST) : passer

  return (
    <>
      {filter.length > 2 && (
        <div className="omtalefilter" role="group" aria-label={filtertekst}>
          {filter.map((f) => (
            <button key={f.om} type="button" aria-pressed={valgt === f.om} onClick={() => settValgt(f.om)}>
              {f.tekst} <span>{f.antall}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="omtaleliste" ref={liste}>
        {vises.map((o, i) => (
          <li key={o.id} className="omtale" data-om={o.om}>
            <div className="omtaletopp">
              <span
                className="stjerner"
                style={{ "--v": o.stjerner } as React.CSSProperties}
                role="img"
                aria-label={o.stjernetekst}
              >
                ★★★★★
              </span>
              <span className="omtalemerke">
                {o.merkebilde && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.merkebilde} alt="" />
                )}
                {o.merke}
              </span>
            </div>
            {o.tekst && (
              <p className="omtaletekst" tabIndex={i === FORST ? -1 : undefined}>
                {o.tekst}
              </p>
            )}
            {!!o.bilder.length && (
              <div className="omtalebilder">
                {o.bilder.map((b) => (
                  <a key={b.src} href={b.src} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.src} alt={b.alt} loading="lazy" />
                  </a>
                ))}
              </div>
            )}
            <p className="hvem">
              <b>{o.navn}</b> {o.kilde}
            </p>
            {o.svar && (
              <div className="svar">
                <b>{o.svar.hvem}</b>
                <p>{o.svar.tekst}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
      {valgt === "alle" && !alle && passer.length > FORST && (
        <p className="omtalebunn">
          <button
            type="button"
            className="knapp kontur"
            onClick={() => {
              settAlle(true)
              requestAnimationFrame(() => liste.current?.children[FORST]?.querySelector<HTMLElement>("[tabindex]")?.focus())
            }}
          >
            {flere}
          </button>
        </p>
      )}
    </>
  )
}

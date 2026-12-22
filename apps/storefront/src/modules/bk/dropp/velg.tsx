"use client"

import { useTranslations } from "next-intl"
import { useEffect, useRef } from "react"

type Props = {
  // Hva som står i telleren og i knappen: «6 plugger», «Legg til 3».
  tekst: string
  belop: string
  leggTil: string
  leggTilBelop: string
  // Navn til skjermlesere: «Banana Scoop», «pakken En av hver».
  hva: string
  antall: number
  steg: number
  maks: number
  endre: (antall: number) => void
}

// ANTALL. Samme kontroll på kortet og i boksen med mer informasjon: «Legg til», og så minus og pluss.
// En sort går i steg på enheten i droppet, en pakke i steg på én. Prisen her er uten rabatt. Rabatten står samlet på brettet.
export default function Velg({ tekst, belop, leggTil, leggTilBelop, hva, antall, steg, maks, endre }: Props) {
  const t = useTranslations("dropp")
  const boks = useRef<HTMLDivElement>(null)
  // Knappen man trykket på, kan bli borte når kontrollen bytter mellom «Legg til» og telleren, eller når pluss blir
  // slått av. Da flyttes fokus til knappen som gjør det samme, ellers til den første som kan brukes.
  const sist = useRef<number | null>(null)
  useEffect(() => {
    const d = sist.current
    sist.current = null
    if (d === null || !boks.current || boks.current.contains(document.activeElement)) {
      return
    }
    const knapp =
      boks.current.querySelector<HTMLButtonElement>(`[data-d="${d}"]:not(:disabled)`) ??
      boks.current.querySelector<HTMLButtonElement>("button:not(:disabled)")
    knapp?.focus()
  })
  const trykk = (d: number) => {
    sist.current = d
    endre(Math.max(0, Math.min(maks, antall + d * steg)))
  }

  return (
    <div className="velg" ref={boks}>
      {antall ? (
        <div className="teller">
          <button type="button" data-d="-1" aria-label={t("velg.farre", { hva })} onClick={() => trykk(-1)}>
            −
          </button>
          <span>
            <b>{tekst}</b>
            {belop}
          </span>
          <button type="button" data-d="1" aria-label={t("velg.flere", { hva })} disabled={antall >= maks} onClick={() => trykk(1)}>
            +
          </button>
        </div>
      ) : maks >= steg ? (
        <button
          type="button"
          className="leggtil"
          data-d="1"
          aria-label={t("velg.leggTilAria", { leggTil, hva, belop: leggTilBelop })}
          onClick={() => trykk(1)}
        >
          {leggTil} <span>{leggTilBelop}</span>
        </button>
      ) : (
        <button type="button" className="leggtil" disabled>
          {t("hyller.utsolgt")}
        </button>
      )}
    </div>
  )
}

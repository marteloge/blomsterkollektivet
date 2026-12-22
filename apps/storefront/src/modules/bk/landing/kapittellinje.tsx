"use client"

import { useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"
import Velger, { Leser } from "./velger"

// KAPITTELLINJEN: sidens egen meny, fra design/runde13/anbefalt/index.html. Den står fast øverst når toppen er rullet
// forbi, viser hvilket kapittel man leser, og har velgeren, så man kan bytte side uten å gå til toppen.
// På mobil står bare navnet på kapitlet man er i (.naa), og velgeren.
// Hvert kapittel er et element på siden med id-en som står her. Lenkene er vanlige ankerlenker og virker uten skript.
export type Kapittel = { id: string; navn: string }

export default function Kapittellinje({ kapitler, les }: { kapitler: Kapittel[]; les: Leser }) {
  const t = useTranslations("landing.kapitler")
  const [lest, settLest] = useState(kapitler[0].id)
  const rull = useRef<HTMLDivElement>(null)

  // Kapitlet som krysser en linje litt over midten av vinduet, er det man leser.
  useEffect(() => {
    const leser = new IntersectionObserver(
      (treff) =>
        treff.forEach((ett) => {
          if (ett.isIntersecting) {
            settLest(ett.target.id)
          }
        }),
      { rootMargin: "-40% 0px -55% 0px" }
    )
    kapitler.forEach(({ id }) => {
      const e = document.getElementById(id)
      if (e) {
        leser.observe(e)
      }
    })
    return () => leser.disconnect()
  }, [kapitler])

  // Er linjen for smal til alle lenkene, ruller den aktive inn til midten.
  useEffect(() => {
    const linje = rull.current
    const her = linje?.querySelector<HTMLElement>("[aria-current]")
    if (linje && her) {
      const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches
      linje.scrollTo({
        left: her.offsetLeft - linje.clientWidth / 2 + her.offsetWidth / 2,
        behavior: rolig ? "auto" : "smooth",
      })
    }
  }, [lest])

  const naa = kapitler.find((k) => k.id === lest) ?? kapitler[0]
  return (
    <nav className="kapitler" id="kapitler" aria-label={t("etikett")}>
      <div className="kapittelrull" ref={rull}>
        {kapitler.map((k) => (
          <a key={k.id} href={`#${k.id}`} aria-current={k.id === lest ? "true" : undefined}>
            {k.navn}
          </a>
        ))}
      </div>
      <a className="naa" href={`#${naa.id}`}>
        {naa.navn}
      </a>
      <Velger les={les} liten />
    </nav>
  )
}

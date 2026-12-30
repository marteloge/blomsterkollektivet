"use client"

import { useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"

// KAPITTELLINJEN på siden for bønder: sidens egen innholdsliste, fra design/runde13/anbefalt/index.html. Den står
// fast øverst når toppen er rullet forbi, og viser hvilket kapittel man leser. Blir den for smal til alle lenkene,
// ruller den sidelengs, og kapitlet man er i, står midt i den.
// Forsiden har den ikke lenger, og velgeren «For deg med hage | For bønder» er tatt ut (Svev 5, «Én meny holder»):
// menyen øverst har de samme lenkene, og «For bønder» står der.
// Hvert kapittel er et element på siden med id-en som står her. Lenkene er vanlige ankerlenker og virker uten skript.
export type Kapittel = { id: string; navn: string }

export default function Kapittellinje({ kapitler }: { kapitler: Kapittel[] }) {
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

  return (
    <nav className="kapitler" id="kapitler" aria-label={t("etikett")}>
      <div className="kapittelrull" ref={rull}>
        {kapitler.map((k) => (
          <a key={k.id} href={`#${k.id}`} aria-current={k.id === lest ? "true" : undefined}>
            {k.navn}
          </a>
        ))}
      </div>
    </nav>
  )
}

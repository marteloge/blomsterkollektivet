"use client"

import { useEffect } from "react"

// Bevegelsene i pitchen på /for-bonder, fra design/runde13/anbefalt/skript.js. Lappene som strykes (.lapper), søylene
// som vokser (.soyler) og boblene i samtalen (.telefon) får .spiller første gang de er i bildet. Stilarket holder dem
// i starttilstanden bare under html.fester, som settes her når bevegelse er på. Med mindre bevegelse eller uten
// skript står de ferdige. Klassen lar også blomstene i engen nederst vaie (blaatrykk.css).
//
// Rammen med bondens side i 01 er tegnet i 1440 piksler og skaleres til vinduet den står i (--s).
export default function Pitchskript() {
  useEffect(() => {
    const rot = document.documentElement
    const beveger = !matchMedia("(prefers-reduced-motion: reduce)").matches
    if (beveger) {
      rot.classList.add("fester")
    }
    const ser = new IntersectionObserver(
      (treff) =>
        treff.forEach((ett) => {
          if (ett.isIntersecting) {
            ett.target.classList.add("spiller")
            ser.unobserve(ett.target)
          }
        }),
      { threshold: 0.35 }
    )
    document.querySelectorAll(".pitch :is(.lapper, .soyler, .telefon)").forEach((e) => ser.observe(e))

    const vinduer = new ResizeObserver((treff) =>
      treff.forEach((ett) => {
        const vindu = ett.target as HTMLElement
        vindu.style.setProperty("--s", String(vindu.clientWidth / 1440))
      })
    )
    document.querySelectorAll(".pitch .bondevisning .vindu:has(iframe)").forEach((e) => vinduer.observe(e))

    return () => {
      ser.disconnect()
      vinduer.disconnect()
      if (beveger) {
        rot.classList.remove("fester")
      }
    }
  }, [])

  return null
}

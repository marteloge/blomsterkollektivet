"use client"

import { useEffect } from "react"

// Inntoningene på forsiden og siden for bønder, fra design/runde13/anbefalt/skript.js: [data-vis] og engen nederst
// (#slutt) får .inne første gang de kommer til syne, som ellers i butikken. Toppen «Svev» står i vanlig flyt og
// trenger ikke skript. Den gamle toppen, der blomstene falt ut mens man rullet, gikk ut med Svev 5.
export default function Landingskript() {
  useEffect(() => {
    const ser = new IntersectionObserver(
      (treff) =>
        treff.forEach((ett) => {
          if (ett.isIntersecting) {
            ett.target.classList.add("inne")
            ser.unobserve(ett.target)
          }
        }),
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    )
    document.querySelectorAll("[data-vis], #slutt").forEach((e) => ser.observe(e))
    return () => ser.disconnect()
  }, [])

  return null
}

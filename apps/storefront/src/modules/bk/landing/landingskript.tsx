"use client"

import { useEffect } from "react"

// Bevegelsene på forsiden og siden for bønder, fra design/runde13/anbefalt/skript.js (som igjen er fra
// design/blaatrykk/index.html). Skriptet leser og skriver rett i DOM-en, slik skissen gjør. Alt det legger til,
// fjernes når komponenten forsvinner, så det tåler Strict Mode og at man går mellom de to sidene.
//
// - Toppen på siden for bønder står fast mot skjermen mens siden ruller over den. --rull på <html> går fra 0 til 1, og
//   stilarket lar blomstene falle ut én og én. Når de er ute (.forbi), kommer kapittellinjen fram. Toppen på
//   forsiden (forside/svev.tsx) står i vanlig flyt og har ikke #toppen, så der skjer ikke dette.
// - Overskriften krympes til det lengste ordet får plass i spalten mellom tegningene.
// - [data-vis] og engen nederst (#slutt) får .inne første gang de kommer til syne, som ellers i butikken.
export default function Landingskript() {
  useEffect(() => {
    const rot = document.documentElement
    const rydd: (() => void)[] = []
    const lytt = (mal: EventTarget, type: string, fn: EventListener, valg?: AddEventListenerOptions) => {
      mal.addEventListener(type, fn, valg)
      rydd.push(() => mal.removeEventListener(type, fn, valg))
    }
    let borte = false

    const toppen = document.getElementById("toppen")
    const fast = document.getElementById("fast")
    if (toppen && fast && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rot.classList.add("fester")
      let ramme = 0
      const oppdater = () => {
        ramme = 0
        const rull = Math.min(1, Math.max(0, scrollY / (toppen.offsetHeight * 0.75)))
        rot.style.setProperty("--rull", rull.toFixed(3))
        fast.classList.toggle("ute", rull >= 1)
        fast.classList.toggle("falmet", rull > 0.4) // teksten er usynlig, så lenkene i den skal ikke kunne trykkes
        rot.classList.toggle("forbi", rull >= 1)
      }
      lytt(
        window,
        "scroll",
        () => {
          if (!ramme) {
            ramme = requestAnimationFrame(oppdater)
          }
        },
        { passive: true }
      )
      lytt(window, "resize", oppdater)
      oppdater()
      rydd.push(() => {
        cancelAnimationFrame(ramme)
        rot.classList.remove("fester", "forbi")
        rot.style.removeProperty("--rull")
      })
    }

    const tittel = document.querySelector<HTMLElement>(".midt h1")
    if (tittel) {
      const tilpass = () => {
        tittel.style.fontSize = ""
        let s = parseFloat(getComputedStyle(tittel).fontSize)
        while (tittel.scrollWidth > tittel.clientWidth + 1 && s > 26) {
          s -= 1
          tittel.style.fontSize = `${s}px`
        }
      }
      lytt(window, "resize", tilpass)
      lytt(document.fonts, "loadingdone", tilpass)
      document.fonts.ready.then(() => {
        if (!borte) {
          tilpass()
        }
      })
    }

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

    return () => {
      borte = true
      ser.disconnect()
      rydd.forEach((fn) => fn())
    }
  }, [])

  return null
}

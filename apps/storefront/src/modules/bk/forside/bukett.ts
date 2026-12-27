"use client"

import { RefObject, useLayoutEffect } from "react"

// BUKETTEN ÅPNER SEG: overgangen inn i klyngen i «Hvem dyrker favoritten din?», fra design/runde14 (favoritt2-1.html og
// favoritt2.js). De tre hodene fra knappen i toppen står samlet midt i klyngen og nikker. Første gang klyngen er minst
// 30 prosent i bildet, springer alle hodene ut til plassen sin, de nærmeste midten først. Bevegelsen står i forside.css.
//
// Klassene på klyngen (<ul>): .foer mens den venter, .spiller mens den går, .ferdig etterpå, og .inviter et øyeblikk
// etterpå, når hodene nikker én gang hvis ingen har valgt noe. Skriptet setter dem rett i DOM-en, så React ikke tegner
// alle hodene på nytt for hvert steg. Uten skript har klyngen ingen av dem og står ferdig.
//
// Står klyngen alt i bildet når siden lastes (lenke til #planter, tilbakeknappen), spilles ingenting. Trykker, skriver
// eller velger man mens den venter eller går, står alt på plass med en gang.

const SPILLETID = 2200
const ROLIG_SPILLETID = 800

// Tilbakeknappen: Next.js ruller tilbake dit man var først etter at forsiden er tegnet på nytt, og mykt. Klyngen er
// da ikke i bildet når overgangen bestemmer seg, men var det da man gikk. Når man nettopp har gått frem eller tilbake
// i historikken, står klyngen derfor ferdig. Tiden er lang nok til at forsiden rekker å hentes og tegnes.
const ETTER_HISTORIKK = 5000
let sistHistorikk = -Infinity
if (typeof window !== "undefined") {
  addEventListener("popstate", () => {
    sistHistorikk = performance.now()
  })
}

// --fx og --fy: avstanden fra hodet til midten av klyngen. --forsink: de nærmeste midten først, og de tre fra knappen
// før alle de andre. --kx og --kd: de tre står side om side i samme rekkefølge som i knappen (data-knapp er plassen
// der) og nikker i hver sin takt.
const plasser = (ul: HTMLUListElement) => {
  const r = ul.getBoundingClientRect()
  const cx = r.left + r.width / 2
  const cy = r.top + r.height * 0.45
  const hoder = [...ul.children].map((li) => {
    const b = li.getBoundingClientRect()
    return { li: li as HTMLElement, b, d: Math.hypot(cx - (b.left + b.width / 2), cy - (b.top + b.height / 2)) }
  })
  const lengst = Math.max(1, ...hoder.map((h) => h.d))
  for (const { li, b, d } of hoder) {
    const k = li.dataset.knapp ? Number(li.dataset.knapp) : -1
    li.style.setProperty("--fx", `${(cx - b.left - b.width / 2).toFixed(1)}px`)
    li.style.setProperty("--fy", `${(cy - b.top - b.height / 2).toFixed(1)}px`)
    li.style.setProperty("--forsink", `${k >= 0 ? 200 : Math.round(320 + (d / lengst) * 420)}ms`)
    if (k >= 0) {
      li.style.setProperty("--kx", `${((k - 1) * b.width * 0.42).toFixed(1)}px`)
      li.style.setProperty("--kd", `${-k * 1.1}s`)
    }
  }
}

export function useBukett(klynge: RefObject<HTMLUListElement | null>) {
  useLayoutEffect(() => {
    const ul = klynge.current
    const flate = ul?.closest<HTMLElement>(".bibliotek")
    if (!ul || !flate) {
      return
    }
    const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches
    let tid = 0

    const ferdig = () => {
      ser.disconnect()
      clearTimeout(tid)
      ul.classList.remove("foer", "spiller")
      ul.classList.add("ferdig")
      // Har ingen valgt noe litt etter overgangen, nikker hodene én gang, ett og ett, som hodene i knappen.
      tid = window.setTimeout(() => {
        if (!rolig && !ul.querySelector('[aria-pressed="true"]')) {
          ul.classList.add("inviter")
          tid = window.setTimeout(() => ul.classList.remove("inviter"), 2400)
        }
      }, 900)
    }
    const spill = () => {
      plasser(ul)
      ul.classList.remove("foer")
      ul.classList.add("spiller")
      tid = window.setTimeout(ferdig, rolig ? ROLIG_SPILLETID : SPILLETID)
    }
    // Det første svaret kommer rett etter at siden er tegnet, og etter at nettleseren har rullet tilbake dit man var.
    // Ser det klyngen da, var den i bildet ved lasting, og den skal stå ferdig.
    let forsteSvar = true
    const ser = new IntersectionObserver(
      ([treff]) => {
        const forst = forsteSvar
        forsteSvar = false
        if (forst && treff.isIntersecting) {
          ferdig()
        } else if (treff.intersectionRatio >= 0.3) {
          ser.disconnect()
          spill()
        }
      },
      { threshold: [0, 0.3] }
    )
    const avbryt = () => {
      if (ul.classList.contains("foer") || ul.classList.contains("spiller")) {
        ferdig()
      }
    }

    // Med et anker i adressen (#planter) ruller Next.js dit etter at siden er tegnet, og mykt (scroll-behavior i
    // blaatrykk.css). Klyngen er da ikke i bildet ennå her, men skal likevel stå ferdig når man kommer fram.
    const r = ul.getBoundingClientRect()
    const fraHistorikk = performance.now() - sistHistorikk < ETTER_HISTORIKK
    if (location.hash || fraHistorikk || (r.top < innerHeight && r.bottom > 0)) {
      ul.classList.add("ferdig")
    } else {
      plasser(ul)
      ul.classList.add("foer")
      ser.observe(ul)
    }
    flate.addEventListener("pointerdown", avbryt)
    flate.addEventListener("keydown", avbryt)
    flate.addEventListener("input", avbryt)
    return () => {
      ser.disconnect()
      clearTimeout(tid)
      flate.removeEventListener("pointerdown", avbryt)
      flate.removeEventListener("keydown", avbryt)
      flate.removeEventListener("input", avbryt)
      ul.classList.remove("foer", "spiller", "ferdig", "inviter")
    }
  }, [klynge])
}

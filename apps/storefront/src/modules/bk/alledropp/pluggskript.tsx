"use client"

import { useLayoutEffect } from "react"

// Bevegelsen i pluggene på «Alle dropp» (pluggene.tsx). Flyttet fra forsideskriptet, med samme logikk og tall som
// design/blaatrykk/index.html og design/runde13/anbefalt/plugger.js. Skriptet leser og skriver rett i DOM-en, slik skissen gjør.
//
// Tre plugger på rad. Hver starter som blå strektegning og blir til foto nedenfra og opp mens man ruller. Så tegnes røttene,
// spaden graver og pluggen senkes i gropen, og tre blomster åpner seg etter tur. På store skjermer står raden fast mens man ruller.
// Forløpet spilles én gang. Etterpå er seksjonen én skjerm høy og festes ikke mer, og den står ferdig resten av besøket,
// også når man kommer tilbake til siden. Med «mindre bevegelse» gjøres ingenting: da vises sluttbildet.
//
// Tidslinjen regnes ut fra hvor seksjonen står i vinduet, ikke fra toppen av siden, så den virker hvor på siden seksjonen ligger.
// Alt skriptet legger til (lyttere, animasjonsrammer, klasser og stiler på <html>), fjernes når komponenten forsvinner.
// useLayoutEffect: tilstanden settes før første tegning, så et forløp som er spilt, ikke blinker som strektegning.
const ROTSTART = [0.35, 0.51, 0.48, 0.38, 0.57, 0.49, 0.58, 0.75, 0.65, 0.83] // når hver rotstrek begynner å tegnes
const SPILT = "bk-plugg-spilt" // i sessionStorage når forløpet er spilt i dette besøket

export default function Pluggskript() {
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const plugg = document.getElementById("plugg")
    const scene = plugg?.querySelector<HTMLElement>(".scene")
    if (!plugg || !scene) return

    const rydd: (() => void)[] = []
    const lytt = (mal: EventTarget, type: string, fn: EventListener, valg?: AddEventListenerOptions | boolean) => {
      mal.addEventListener(type, fn, valg)
      rydd.push(() => mal.removeEventListener(type, fn, valg))
    }
    const rammer = new Set<number>()
    const ramme = (fn: () => void) => {
      const id = requestAnimationFrame(() => {
        rammer.delete(id)
        fn()
      })
      rammer.add(id)
    }

    const rot = document.documentElement
    const pluggkort = [...plugg.querySelectorAll<HTMLElement>(".pluggrad > li")]
    const klem = (v: number) => Math.max(0, Math.min(1, v))
    const mykt = (v: number) => {
      v = klem(v)
      return v * v * (3 - 2 * v)
    }
    const festes = matchMedia("(min-width: 901px) and (min-height: 680px)") // samme grense som i blaatrykk.css: her står raden fast
    const rotter = [...pluggkort[0].querySelectorAll<SVGPathElement>(".dekor path")]
    const jord = plugg.querySelector<SVGGElement>("#jord")!
    const spade = plugg.querySelector<SVGGElement>("#spade")!
    const knopper = [...pluggkort[2].querySelectorAll<HTMLElement>(".blom")]
    // mal er hvor langt man har rullet gjennom den festede seksjonen (0–1). vist følger etter med litt treghet, så det glir også med musehjul.
    let mal = 0
    let vist: number | null = null
    let glir = false
    let venter = false
    // Et kort som er spilt ferdig, blir stående som foto, også når man ruller opp igjen.
    const ferdig = pluggkort.map(() => false)
    let spilt = false

    const tegnPlugger = () => {
      if (spilt) return
      const vh = innerHeight
      const festet = festes.matches
      pluggkort.forEach((k, i) => {
        const topp = k.getBoundingClientRect().top
        // t er kortets egen tidslinje, 0–1. Festet: de tre starter på 0, 29 og 58 % av rullingen. Ellers: etter hvor kortet står i vinduet.
        let t = festet ? ((vist ?? 0) - 0.29 * i) / 0.37 : (vh * 0.55 - topp) / (vh * 0.5)
        if (t >= 1) ferdig[i] = true
        if (ferdig[i]) t = 1
        const fram = mykt(t / 0.67)
        k.style.setProperty("--kom", ferdig[i] ? "1" : mykt((vh - topp) / (vh * 0.43) - 0.09 * i).toFixed(3))
        k.style.setProperty("--strek", `${(106 - 112 * fram).toFixed(2)}%`)
        k.style.setProperty("--foto", `${((106 - 112 * fram - 2.72727) * 1.1).toFixed(2)}%`)
        if (i === 0) {
          rotter.forEach((p, j) => {
            const u = mykt((t - ROTSTART[j]) / 0.17)
            p.style.strokeDashoffset = `${1 - u}`
            p.style.opacity = `${klem(12 * u)}`
          })
        } else if (i === 1) {
          const grav = mykt((t - 0.28) / 0.48)
          const sett = mykt((t - 0.5) / 0.43)
          jord.style.clipPath = `inset(0 0 0 ${(100 - 100 * grav).toFixed(2)}%)`
          spade.style.opacity = `${klem(grav * 3)}`
          spade.style.transform = `translate(${14 * (1 - grav)}px, ${-42 * (1 - grav)}px) rotate(${
            16 * (1 - grav) - 8 * Math.sin(Math.PI * grav)
          }deg)`
          k.style.setProperty("--senk", `${(-26 * (1 - sett) * mykt(t / 0.26)).toFixed(2)}px`)
        } else {
          const enhet = (k.firstElementChild as HTMLElement).offsetWidth / 440 // tegningen er laget i en rute på 440
          knopper.forEach((b, j) => {
            const u = klem((t - 0.36 - 0.14 * j) / 0.32)
            b.style.opacity = `${klem(u * 4)}`
            b.style.translate = `0 ${((1 - u) * 75 * enhet).toFixed(1)}px`
            b.style.scale = `${1 + 2.38 * (u - 1) ** 3 + 1.38 * (u - 1) ** 2}` // spretter litt over full størrelse før den faller til ro
            b.style.setProperty("--vri", `${(j === 1 ? 1 : -1) * 32 * (1 - u)}deg`)
          })
        }
      })
      if (ferdig.every(Boolean)) {
        // Alle tre er spilt. Seksjonen blir én skjerm høy og festes ikke mer, så man slipper å rulle gjennom den igjen.
        // Rullingen flyttes like langt som raden flytter seg, så ingenting hopper på skjermen.
        spilt = true
        try {
          sessionStorage.setItem(SPILT, "1")
        } catch {
          // Uten lagring spilles forløpet igjen neste gang siden åpnes.
        }
        const for_ = scene.getBoundingClientRect().top
        plugg.classList.add("spilt")
        const flyttet = scene.getBoundingClientRect().top - for_
        if (flyttet) scrollBy({ top: flyttet, behavior: "instant" })
        // Nettleseren kan igjen holde innholdet i ro selv når noe over endrer høyde.
        ramme(() => ramme(() => (rot.style.overflowAnchor = "")))
      }
    }

    rot.classList.add("fester") // slår på strektegningene og festingen i blaatrykk.css
    rot.style.overflowAnchor = "none" // til pluggene er spilt: da krymper seksjonen, og rullingen flyttes for hånd (se tegnPlugger)
    rydd.push(() => {
      rot.classList.remove("fester")
      rot.style.overflowAnchor = ""
      plugg.classList.remove("spilt")
    })

    const glid = () => {
      vist = vist! + (mal - vist!) * 0.16
      if (Math.abs(mal - vist) < 0.0005) vist = mal
      tegnPlugger()
      if (vist !== mal && !spilt) ramme(glid)
      else glir = false
    }
    const folgRulling = () => {
      venter = false
      if (spilt) return
      const r = plugg.getBoundingClientRect()
      mal = klem(-r.top / Math.max(1, r.height - scene.offsetHeight))
      if (vist === null || !festes.matches) vist = mal
      tegnPlugger()
      if (!glir && vist !== mal) {
        glir = true
        ramme(glid)
      }
    }

    // Spilt før i dette besøket, eller siden åpnes med en adresse til noe nedenfor pluggene (#droppene):
    // forløpet regnes som spilt før nettleseren ruller. Ellers ruller den gjennom den festede strekningen,
    // og rullingen blir avbrutt når seksjonen krymper underveis.
    const fullfor = () => {
      if (!spilt) {
        ferdig.fill(true)
        tegnPlugger()
      }
    }
    const nedenfor = (id: string) => {
      const e = id && document.getElementById(decodeURIComponent(id))
      return !!e && !plugg.contains(e) && !!(plugg.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)
    }
    let forSpilt = false
    try {
      forSpilt = sessionStorage.getItem(SPILT) === "1"
    } catch {
      // Uten lagring spilles forløpet hver gang.
    }
    if (forSpilt || nedenfor(location.hash.slice(1))) fullfor()
    else folgRulling()

    lytt(
      window,
      "scroll",
      () => {
        if (!venter) {
          venter = true
          ramme(folgRulling)
        }
      },
      { passive: true }
    )
    lytt(window, "resize", folgRulling)
    lytt(
      document,
      "click",
      (e) => {
        const a = (e.target as Element).closest?.('a[href^="#"]')
        if (a && nedenfor(a.getAttribute("href")!.slice(1))) fullfor()
      },
      true
    )

    return () => {
      rammer.forEach(cancelAnimationFrame)
      rydd.forEach((fn) => fn())
    }
  }, [])

  return null
}

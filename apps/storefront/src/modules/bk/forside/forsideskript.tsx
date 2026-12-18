"use client"

import { useEffect } from "react"

// Bevegelsene på forsiden, flyttet fra skriptet i design/blaatrykk/index.html med samme logikk og tall.
// Skriptet leser og skriver rett i DOM-en, slik skissen gjør. Alt det legger til (lyttere, observatører,
// tidtakere, animasjonsrammer, klasser og stiler på <html>) fjernes igjen når komponenten forsvinner,
// så det tåler Strict Mode og at man navigerer bort og tilbake.
const ROTSTART = [0.35, 0.51, 0.48, 0.38, 0.57, 0.49, 0.58, 0.75, 0.65, 0.83] // når hver rotstrek begynner å tegnes

export default function Forsideskript() {
  useEffect(() => {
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
    const tidtakere = new Set<number>()
    const senere = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        tidtakere.delete(id)
        fn()
      }, ms)
      tidtakere.add(id)
    }
    let borte = false

    // Navnet på en blomst skyves inn hvis det ellers ville gått ut over kanten av skjermen.
    const droppliste = document.getElementById("droppliste")
    if (droppliste) {
      const skyvInn = (e: Event) => {
        const k = (e.target as Element).closest?.(".hodeknapp")
        if (!k) return
        const s = k.querySelector<HTMLElement>(".navn")!
        const kant = 10
        const maal = () => {
          const r = s.getBoundingClientRect()
          const fra = parseFloat(s.style.getPropertyValue("--skyv")) || 0
          s.style.setProperty(
            "--skyv",
            `${Math.round(fra + (r.left < kant ? kant - r.left : r.right > innerWidth - kant ? innerWidth - kant - r.right : 0))}px`
          )
        }
        s.style.setProperty("--skyv", "0px")
        maal()
        senere(maal, 300) // en gang til når blomsten har løftet seg ferdig
      }
      lytt(droppliste, "mouseover", skyvInn)
      lytt(droppliste, "focusin", skyvInn)
    }

    // PLUGGEN. Tre plugger på rad. Hver starter som blå strektegning og blir til foto nedenfra og opp mens man ruller.
    // Så tegnes røttene, spaden graver og pluggen senkes i gropen, og tre blomster åpner seg etter tur. Ruller man opp, går alt baklengs.
    const rot = document.documentElement
    const toppen = document.getElementById("toppen")!
    const plugg = document.getElementById("plugg")!
    const fast = document.getElementById("fast")!
    const scene = plugg.querySelector<HTMLElement>(".scene")!
    const pluggkort = [...document.querySelectorAll<HTMLElement>("#pluggrad li")]
    const klem = (v: number) => Math.max(0, Math.min(1, v))
    const mykt = (v: number) => {
      v = klem(v)
      return v * v * (3 - 2 * v)
    }
    const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches
    const festes = matchMedia("(min-width: 901px) and (min-height: 680px)") // samme grense som i stilarket: her står raden fast
    const rotter = [...pluggkort[0].querySelectorAll<SVGPathElement>(".dekor path")]
    const jord = document.getElementById("jord")!
    const spade = document.getElementById("spade")!
    const knopper = [...pluggkort[2].querySelectorAll<HTMLElement>(".blom")]
    // mal er hvor langt man har rullet gjennom den festede seksjonen (0–1). vist følger etter med litt treghet, så det glir også med musehjul.
    let mal = 0
    let vist: number | null = null
    let glir = false
    // Forløpet spilles én gang. Et kort som er spilt ferdig, blir stående som foto, også når man ruller opp igjen.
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
          spade.style.transform = `translate(${14 * (1 - grav)}px, ${-42 * (1 - grav)}px) rotate(${16 * (1 - grav) - 8 * Math.sin(Math.PI * grav)}deg)`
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
        const for_ = scene.getBoundingClientRect().top
        plugg.classList.add("spilt")
        const flyttet = scene.getBoundingClientRect().top - for_
        if (flyttet) scrollBy({ top: flyttet, behavior: "instant" })
        // Nettleseren kan igjen holde innholdet i ro selv når noe over endrer høyde.
        ramme(() => ramme(() => {
          rot.style.overflowAnchor = ""
        }))
      }
    }
    if (!rolig) {
      rot.classList.add("fester") // toppen står fast mot skjermen mens blomstene faller ut
      rot.style.overflowAnchor = "none" // til pluggene er spilt: da krymper seksjonen, og rullingen flyttes for hånd (se tegnPlugger)
      rydd.push(() => {
        rot.classList.remove("fester")
        rot.style.overflowAnchor = ""
      })
      const overganger = [...document.querySelectorAll<HTMLElement>("[data-overgang]")]
      let venter = false
      const glid = () => {
        vist = vist! + (mal - vist!) * 0.16
        if (Math.abs(mal - vist) < 0.0005) vist = mal
        tegnPlugger()
        if (vist !== mal && !spilt) ramme(glid)
        else glir = false
      }
      const oppdater = () => {
        venter = false
        const vh = innerHeight
        // Toppen: --rull går fra 0 til 1 mens man ruller forbi den. Stilarket bruker tallet til å la blomstene vike én og én.
        // Innholdet i toppen står fast mot skjermen. Blomstene er falt helt ut når tre firedeler av toppen er rullet forbi.
        const rull = klem(scrollY / (toppen.offsetHeight * 0.75))
        toppen.style.setProperty("--rull", rull.toFixed(3))
        fast.classList.toggle("ute", rull >= 1)
        fast.classList.toggle("falmet", rull > 0.4) // teksten er usynlig, så lenkene i den skal ikke kunne trykkes
        // Pluggene: hvor langt man har rullet gjennom seksjonen mens raden står fast.
        if (!spilt) {
          const r = plugg.getBoundingClientRect()
          mal = klem(-r.top / Math.max(1, r.height - scene.offsetHeight))
          if (vist === null || !festes.matches) vist = mal
          tegnPlugger()
          if (!glir && vist !== mal) {
            glir = true
            ramme(glid)
          }
        }
        // Overganger: hver seksjon toner inn mens den kommer opp, og ut mens den forlater bildet.
        for (const e of overganger) {
          const s = e.parentElement!.getBoundingClientRect()
          // Pluggseksjonen venter («sent») til blomstene i toppen er på vei ut, så de to ikke ligger oppå hverandre.
          // En seksjon er helt inne når toppen er kommet 60 % opp i vinduet. Den siste kommer ikke så langt på en høy skjerm, så der er den helt inne når siden er rullet til bunns.
          const igjen = rot.scrollHeight - scrollY - s.top // fra seksjonens topp til sidens slutt
          e.style.setProperty(
            "--inn",
            (e.dataset.overgang === "sent"
              ? klem((vh * 0.55 - s.top) / (vh * 0.45))
              : klem((vh - s.top) / Math.max(1, Math.min(vh * 0.6, igjen - 1)))
            ).toFixed(3)
          )
          e.style.setProperty("--ut", klem((vh * 0.55 - s.bottom) / (vh * 0.45)).toFixed(3))
        }
      }
      lytt(
        window,
        "scroll",
        () => {
          if (!venter) {
            venter = true
            ramme(oppdater)
          }
        },
        { passive: true }
      )
      lytt(window, "resize", oppdater)
      oppdater()

      // Lenker til noe nedenfor pluggene (og sider som lastes med en slik adresse): forløpet regnes som spilt før nettleseren ruller.
      // Ellers ruller den gjennom den festede strekningen, og rullingen blir avbrutt når seksjonen krymper underveis.
      const nedenfor = (id: string) => {
        const e = id && document.getElementById(id)
        return !!e && !plugg.contains(e) && !!(plugg.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)
      }
      const fullfor = () => {
        if (!spilt) {
          ferdig.fill(true)
          tegnPlugger()
        }
      }
      lytt(
        document,
        "click",
        (e) => {
          const a = (e.target as Element).closest?.('a[href^="#"]')
          if (a && nedenfor(a.getAttribute("href")!.slice(1))) fullfor()
        },
        true
      )
      if (nedenfor(location.hash.slice(1))) fullfor()
    }

    // Lenkene i toppen går rett til droppene, uten å rulle gjennom pluggseksjonen på veien.
    // Siden toner kort ut, hopper, og toner inn igjen.
    rydd.push(() => rot.classList.remove("hopper"))
    document.querySelectorAll<HTMLAnchorElement>("[data-hopp]").forEach((a) =>
      lytt(a, "click", (e) => {
        const dit = document.querySelector(a.getAttribute("href")!)
        if (!dit) return
        e.preventDefault()
        const hopp = () => {
          vist = null
          scrollTo({ top: dit.getBoundingClientRect().top + scrollY, behavior: "instant" })
          // Next holder sin egen tilstand i history.state; den beholdes når adressen byttes.
          history.replaceState(history.state, "", a.getAttribute("href"))
        }
        if (rolig) return hopp()
        rot.classList.add("hopper")
        senere(() => {
          hopp()
          rot.classList.remove("hopper")
        }, 220)
      })
    )

    // Overskriften i toppen står i en smal spalte mellom tegningene. Er det lengste ordet for bredt i den valgte skriften, krympes den til det får plass.
    const h1 = document.querySelector<HTMLElement>(".midt h1")
    if (h1) {
      const tilpass = () => {
        h1.style.fontSize = ""
        let s = parseFloat(getComputedStyle(h1).fontSize)
        while (h1.scrollWidth > h1.clientWidth + 1 && s > 26) {
          s -= 1
          h1.style.fontSize = `${s}px`
        }
      }
      lytt(window, "resize", tilpass)
      lytt(document.fonts, "loadingdone", tilpass)
      document.fonts.ready.then(() => {
        if (!borte) tilpass()
      })
    }

    // Kort og tekst toner inn første gang de kommer til syne.
    const ser = new IntersectionObserver(
      (treff) =>
        treff.forEach((t) => {
          if (t.isIntersecting) {
            t.target.classList.add("inne")
            ser.unobserve(t.target)
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    )
    document.querySelectorAll("[data-vis], #slutt").forEach((e) => ser.observe(e))

    return () => {
      borte = true
      ser.disconnect()
      rammer.forEach(cancelAnimationFrame)
      tidtakere.forEach(clearTimeout)
      rydd.forEach((fn) => fn())
    }
  }, [])

  return null
}

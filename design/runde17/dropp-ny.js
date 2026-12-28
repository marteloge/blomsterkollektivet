// RUNDE 17: det som skjer i nettleseren i «Alle dropp» (dropp-ny.html). Filtrene, arket på mobil, den flytende knappen
// og bevegelsen i pluggene. Alt står i adressen: pushState når man velger noe, så tilbakeknappen virker.
// Markeringen kommer fra dropp-ny-mal.js. Uten skript står siden som dropp-ny-lag.js skrev den.

(() => {
  const M = globalThis.DROPPMAL
  const D = globalThis.DROPPDATA
  const rot = document.documentElement
  const $ = (s) => document.querySelector(s)
  const smal = matchMedia("(max-width: 900px)")
  const roligBevegelse = () => matchMedia("(prefers-reduced-motion: reduce)").matches || t.rolig

  let t = M.lesAdresse(location.search)
  let apenGruppe = null
  let fokusForArk = null

  // Bytter innholdet bare når det er endret.
  const sett = (el, html) => {
    if (!el || el.innerHTML === html) return false
    el.innerHTML = html
    return true
  }

  // ============ TEGN SIDEN ut fra tilstanden
  const tegn = () => {
    const fokus = document.activeElement?.dataset?.nokkel
    const alle = D.droppene(t.tilstand, t.antall)
    const liste = M.treff(alle, t)
    rot.dataset.topp = t.topp
    rot.dataset.hjelp = t.hjelp
    rot.dataset.hoder = t.hoder
    rot.dataset.ki = t.ki
    rot.classList.toggle("kapsel", t.kapsel)
    rot.classList.toggle("rolig", roligBevegelse())
    sett($("#linje"), M.linje(alle, liste, t))
    sett($("#innhold"), M.innhold(alle, liste, t))
    const linje = M.mobillinje(alle, liste, t)
    sett($("#mobillinje"), linje)
    rot.classList.toggle("har-filtre", Boolean(linje))
    sett($("#arkinnhold"), M.arkInnhold(alle, t))
    sett($("#arkfot"), M.arkFot(alle, liste, t))
    sett($("#styring"), M.styring(t))
    // Nedtrekkslisten som var åpen, står åpen.
    if (apenGruppe) {
      const d = document.querySelector(`#linje details[data-gruppe="${apenGruppe}"]`)
      if (d) d.open = true
    }
    // Fokus står der det sto. Er valget borte (Fjern alle), går det til tallet over listen.
    if (fokus && (document.activeElement === document.body || !document.activeElement)) {
      const igjen = (rot.classList.contains("arkapent") ? $("#ark") : document).querySelector(`[data-nokkel="${CSS.escape(fokus)}"]`)
      if (igjen) igjen.focus({ preventScroll: true })
      else if (!rot.classList.contains("arkapent")) {
        const tall = $("#tall")
        tall.tabIndex = -1
        tall.focus({ preventScroll: true })
      }
    }
  }

  const ga = (href) => {
    const url = new URL(href, location.href)
    t = M.lesAdresse(url.search)
    history.pushState(null, "", url.pathname + url.search + url.hash)
    tegn()
  }
  addEventListener("popstate", () => {
    t = M.lesAdresse(location.search)
    tegn()
  })

  // Valgene er lenker med hele adressen. Med skript byttes bare innholdet.
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='?']")
    if (!a || !a.closest("#linje, #innhold, #ark") || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    ga(a.getAttribute("href"))
  })

  // ============ NEDTREKKSLISTENE (sted når det er mange, type og farge). Én åpen om gangen. Esc og klikk utenfor lukker.
  document.addEventListener("toggle", (e) => {
    const d = e.target
    if (!(d instanceof HTMLDetailsElement) || !d.closest("#linje")) return
    if (d.open) {
      apenGruppe = d.dataset.gruppe
      for (const annen of document.querySelectorAll("#linje details[open]")) if (annen !== d) annen.open = false
    } else if (apenGruppe === d.dataset.gruppe) {
      apenGruppe = null
    }
  }, true)
  document.addEventListener("click", (e) => {
    // Et valg i listen tegner linjen på nytt, og da er elementet man trykket på, borte. Det er ikke et klikk utenfor.
    if (apenGruppe && e.target.isConnected && !e.target.closest("#linje details")) {
      for (const d of document.querySelectorAll("#linje details[open]")) d.open = false
      apenGruppe = null
    }
  })

  // ============ ARKET PÅ MOBIL. Valgene virker med en gang, og listen bak oppdateres. «Vis n dropp» lukker.
  const ark = $("#ark")
  const apneArk = () => {
    if (rot.classList.contains("arkapent")) return
    fokusForArk = document.activeElement
    ark.hidden = false
    ark.style.removeProperty("--dra")
    rot.classList.add("arkapent")
    requestAnimationFrame(() => requestAnimationFrame(() => ark.classList.add("apen")))
    $("#mobillinje .filterknapp")?.setAttribute("aria-expanded", "true")
    ark.querySelector(".lukk").focus({ preventScroll: true })
  }
  const lukkArk = () => {
    if (!rot.classList.contains("arkapent")) return
    ark.classList.remove("apen", "drar")
    ark.style.removeProperty("--dra")
    rot.classList.remove("arkapent")
    $("#mobillinje .filterknapp")?.setAttribute("aria-expanded", "false")
    setTimeout(() => {
      if (!ark.classList.contains("apen")) ark.hidden = true
    }, roligBevegelse() ? 0 : 380)
    const knapp = $("#mobillinje .filterknapp")
    ;(knapp || fokusForArk)?.focus?.({ preventScroll: true })
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("#mobillinje .filterknapp")) apneArk()
    else if (e.target.closest("#ark .lukk, #ark [data-nokkel='vis'], .bakteppe")) lukkArk()
  })
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return
    if (rot.classList.contains("arkapent")) lukkArk()
    else if (apenGruppe) {
      const d = document.querySelector(`#linje details[data-gruppe="${apenGruppe}"]`)
      if (d) {
        d.open = false
        d.querySelector("summary").focus()
      }
      apenGruppe = null
    }
  })
  // Fokus blir i arket mens det er åpent.
  ark.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return
    const kan = [...ark.querySelectorAll("a[href], button, [tabindex]:not([tabindex='-1'])")].filter((el) => el.offsetParent)
    const forste = kan[0]
    const siste = kan.at(-1)
    if (e.shiftKey && document.activeElement === forste) {
      e.preventDefault()
      siste.focus()
    } else if (!e.shiftKey && document.activeElement === siste) {
      e.preventDefault()
      forste.focus()
    }
  })
  // Dra: opp på linjen åpner arket, ned på toppen av arket lukker det. Bare transform.
  // Pekeren fanges først når den har flyttet seg, så et vanlig trykk på knappene blir et klikk.
  const dra = (flate, nar) => {
    let start = null
    let fanget = false
    flate.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return
      start = e.clientY
      fanget = false
    })
    flate.addEventListener("pointermove", (e) => {
      if (start === null) return
      const dy = e.clientY - start
      if (!fanget && Math.abs(dy) > 6) {
        fanget = true
        flate.setPointerCapture(e.pointerId)
      }
      if (fanget) nar.flytt?.(dy)
    })
    const slipp = (e) => {
      if (start === null) return
      const dy = fanget ? e.clientY - start : 0
      start = null
      fanget = false
      nar.slipp(dy)
    }
    flate.addEventListener("pointerup", slipp)
    flate.addEventListener("pointercancel", () => {
      start = null
      nar.slipp(0)
    })
  }
  dra($("#mobillinje"), { slipp: (dy) => dy < -30 && apneArk() })
  dra(ark.querySelector(".arkhode"), {
    flytt: (dy) => {
      ark.classList.add("drar")
      ark.style.setProperty("--dra", `${Math.max(0, dy)}px`)
    },
    slipp: (dy) => {
      ark.classList.remove("drar")
      if (dy > 80) lukkArk()
      else ark.style.removeProperty("--dra")
    },
  })
  smal.addEventListener("change", () => {
    if (!smal.matches) lukkArk()
  })

  // ============ DEN FLYTENDE KNAPPEN forsvinner når pluggdelen er i bildet.
  const plugg = document.getElementById("plugg")
  new IntersectionObserver(([e]) => rot.classList.toggle("plugg-synlig", e.isIntersecting)).observe(plugg)

  tegn()
  rot.classList.add("klar")

  // ============ PLUGGENE: bevegelsen fra butikken (apps/storefront/src/modules/bk/alledropp/pluggskript.tsx), med samme
  // logikk og tall. Tre plugger går fra blå strektegning til foto nedenfra og opp mens man ruller. Røttene tegnes, spaden graver
  // og pluggen senkes i gropen, og tre blomster åpner seg. På stor skjerm står raden fast mens man ruller (290svh).
  // Forløpet spilles én gang i besøket. Med rolig bevegelse gjøres ingenting: da står sluttbildet.
  const ROTSTART = [0.35, 0.51, 0.48, 0.38, 0.57, 0.49, 0.58, 0.75, 0.65, 0.83]
  const SPILT = "r17-plugg-spilt"
  if (roligBevegelse()) return
  const scene = plugg.querySelector(".scene")
  const pluggkort = [...plugg.querySelectorAll(".pluggrad > li")]
  const klem = (v) => Math.max(0, Math.min(1, v))
  const mykt = (v) => {
    v = klem(v)
    return v * v * (3 - 2 * v)
  }
  const festes = matchMedia("(min-width: 901px) and (min-height: 680px)")
  const rotter = [...pluggkort[0].querySelectorAll(".dekor path")]
  const jord = plugg.querySelector("#jord")
  const spade = plugg.querySelector("#spade")
  const knopper = [...pluggkort[2].querySelectorAll(".blom")]
  let mal = 0
  let vist = null
  let glir = false
  let venter = false
  const ferdig = pluggkort.map(() => false)
  let spilt = false

  const tegnPlugger = () => {
    if (spilt) return
    const vh = innerHeight
    const festet = festes.matches
    pluggkort.forEach((k, i) => {
      const topp = k.getBoundingClientRect().top
      let tid = festet ? ((vist ?? 0) - 0.29 * i) / 0.37 : (vh * 0.55 - topp) / (vh * 0.5)
      if (tid >= 1) ferdig[i] = true
      if (ferdig[i]) tid = 1
      const fram = mykt(tid / 0.67)
      k.style.setProperty("--kom", ferdig[i] ? "1" : mykt((vh - topp) / (vh * 0.43) - 0.09 * i).toFixed(3))
      k.style.setProperty("--strek", `${(106 - 112 * fram).toFixed(2)}%`)
      k.style.setProperty("--foto", `${((106 - 112 * fram - 2.72727) * 1.1).toFixed(2)}%`)
      if (i === 0) {
        rotter.forEach((p, j) => {
          const u = mykt((tid - ROTSTART[j]) / 0.17)
          p.style.strokeDashoffset = `${1 - u}`
          p.style.opacity = `${klem(12 * u)}`
        })
      } else if (i === 1) {
        const grav = mykt((tid - 0.28) / 0.48)
        const sett_ = mykt((tid - 0.5) / 0.43)
        jord.style.clipPath = `inset(0 0 0 ${(100 - 100 * grav).toFixed(2)}%)`
        spade.style.opacity = `${klem(grav * 3)}`
        spade.style.transform = `translate(${14 * (1 - grav)}px, ${-42 * (1 - grav)}px) rotate(${16 * (1 - grav) - 8 * Math.sin(Math.PI * grav)}deg)`
        k.style.setProperty("--senk", `${(-26 * (1 - sett_) * mykt(tid / 0.26)).toFixed(2)}px`)
      } else {
        const enhet = k.firstElementChild.offsetWidth / 440
        knopper.forEach((b, j) => {
          const u = klem((tid - 0.36 - 0.14 * j) / 0.32)
          b.style.opacity = `${klem(u * 4)}`
          b.style.translate = `0 ${((1 - u) * 75 * enhet).toFixed(1)}px`
          b.style.scale = `${1 + 2.38 * (u - 1) ** 3 + 1.38 * (u - 1) ** 2}`
          b.style.setProperty("--vri", `${(j === 1 ? 1 : -1) * 32 * (1 - u)}deg`)
        })
      }
    })
    if (ferdig.every(Boolean)) {
      spilt = true
      try {
        sessionStorage.setItem(SPILT, "1")
      } catch {
        // Uten lagring spilles forløpet igjen neste gang.
      }
      const for_ = scene.getBoundingClientRect().top
      plugg.classList.add("spilt")
      const flyttet = scene.getBoundingClientRect().top - for_
      if (flyttet) scrollBy({ top: flyttet, behavior: "instant" })
      requestAnimationFrame(() => requestAnimationFrame(() => (rot.style.overflowAnchor = "")))
    }
  }

  rot.classList.add("fester")
  rot.style.overflowAnchor = "none"

  const glid = () => {
    vist = vist + (mal - vist) * 0.16
    if (Math.abs(mal - vist) < 0.0005) vist = mal
    tegnPlugger()
    if (vist !== mal && !spilt) requestAnimationFrame(glid)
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
      requestAnimationFrame(glid)
    }
  }
  const fullfor = () => {
    if (!spilt) {
      ferdig.fill(true)
      tegnPlugger()
    }
  }
  const nedenfor = (id) => {
    const e = id && document.getElementById(decodeURIComponent(id))
    return Boolean(e) && !plugg.contains(e) && Boolean(plugg.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)
  }
  let forSpilt = false
  try {
    forSpilt = sessionStorage.getItem(SPILT) === "1"
  } catch {
    // Uten lagring spilles forløpet hver gang.
  }
  if (forSpilt || nedenfor(location.hash.slice(1))) fullfor()
  else folgRulling()

  addEventListener("scroll", () => {
    if (!venter) {
      venter = true
      requestAnimationFrame(folgRulling)
    }
  }, { passive: true })
  addEventListener("resize", folgRulling)
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href^='#']")
    if (a && nedenfor(a.getAttribute("href").slice(1))) fullfor()
  }, true)
})()

// RUNDE 18: det som skjer i nettleseren i skissen av plantebiblioteket. Søk, filtre, visningen (Hoder eller Foto),
// linjen nederst på mobil som trekkes opp til et ark, den valgte sorten (panel eller ark), og spørsmålet om
// informasjonskapsler som en pille. Alt står i adressen. Visningen huskes også i nettleseren (localStorage).

(() => {
  const M = globalThis.BIBMAL
  const S = globalThis.BIBSIDER
  const D = globalThis.BIB
  const rot = document.documentElement
  const side = rot.dataset.side
  const smal = matchMedia("(max-width: 900px)")
  const rolig = rot.classList.contains("rolig")
  const $ = (s) => document.querySelector(s)
  const HUSK = "bib18-visning"
  const KAPSEL = "bib18-kapsel"

  let t = M.lesAdresse(location.search)
  // Står ikke visningen i adressen, brukes den man valgte sist. Den skrives inn i adressen, så lenken kan deles.
  if (!t.visning && side !== "sort") {
    const husket = localStorage.getItem(HUSK)
    if (husket === "foto") {
      t = { ...t, visning: "foto" }
      history.replaceState(null, "", location.pathname + M.adresse(t).replace(/^\?$/, ""))
    }
  }
  let alle = D.sorter(t.antall, t.enart)
  let utkast = null
  // MENYEN TIL VENSTRE (stor skjerm). Åpen eller lukket står på <html> (.menyapen), satt allerede i <head>, så siden
  // ikke blinker. Valget huskes i nettleseren, ikke i adressen: det er hvordan man liker å se siden, ikke hva man leter
  // etter, og en delt lenke skal ikke åpne menyen hos den som får den.
  const MENY = "bib18-meny"
  let menyOpner = null
  let fokusForArk = null

  const sett = (el, html) => {
    if (!el || el.innerHTML === html) return false
    el.innerHTML = html
    return true
  }
  const synlige = () => M.ordne(M.treff(alle, t))
  const finnSort = (handle) => alle.find((s) => s.handle === handle) || D.sorter(300).find((s) => s.handle === handle)

  // ============ TEGN SIDEN PÅ NYTT ut fra tilstanden
  const tegn = ({ ny = false } = {}) => {
    const fokus = document.activeElement?.dataset?.nokkel
    rot.dataset.visning = M.visning(t)
    if (side === "oversikt") {
      sett($("#filtre"), M.filtre(alle, t))
      sett($("#menyinn"), M.meny(alle, t))
      sett($("#toppknapp"), M.toppknapp(t))
      sett($("#valgte"), M.valgte(t))
      const bryter = $(".topp1 .visbryter")
      if (bryter) bryter.outerHTML = M.bryter(t)
      if (sett($("#treff"), M.treffliste(alle, t)) && ny) animerInn()
    } else if (side === "slekt") {
      if (sett($("#innhold"), S.slekt(t, alle)) && ny) animerInn()
    } else if (side === "sort") {
      const s = finnSort(t.sort) || alle[0]
      if (sett($("#side"), S.sort(s, t, alle))) document.title = document.title.replace(/^[^·]+/, `${s.fullt} `)
    }
    sett($("#linjetekst"), M.linjetekst(alle, t))
    const antall = $("#antall")
    if (antall) antall.textContent = M.antallTekst(M.treff(alle, t).length, alle.length)
    rot.dataset.meny = t.meny
    rot.dataset.rad = t.rad
    menyknapper()
    if (utkast) sett($("#arkinnhold"), M.arkInnhold(alle, utkast))
    // Fokus står der det sto. Var det et valg som ble fjernet, går det til neste valgte, og ellers til overskriften.
    if (fokus && document.activeElement === document.body) {
      const igjen = document.querySelector(`[data-nokkel="${CSS.escape(fokus)}"]`)
        || (fokus.startsWith("fjern") && (document.querySelector(".valgt") || document.querySelector("h1")))
      if (igjen?.matches("h1")) igjen.tabIndex = -1
      igjen?.focus({ preventScroll: true })
    }
    styring()
  }

  const animerInn = () => {
    if (rolig) return
    const el = $("#treff")
    if (!el) return
    el.classList.remove("kommer")
    void el.offsetWidth
    el.classList.add("kommer")
    clearTimeout(animerInn.tid)
    animerInn.tid = setTimeout(() => el.classList.remove("kommer"), 900)
  }

  // ============ ADRESSEN
  const ga = (href, { erstatt = false } = {}) => {
    const url = new URL(href, location.href)
    if (url.pathname !== location.pathname) {
      location.href = url.href
      return
    }
    const forrige = t
    t = M.lesAdresse(url.search)
    if (t.visning) localStorage.setItem(HUSK, t.visning)
    if (t.antall !== forrige.antall || t.enart !== forrige.enart) alle = D.sorter(t.antall, t.enart)
    history[erstatt ? "replaceState" : "pushState"](null, "", url.pathname + url.search)
    tegn({ ny: true })
    synkValg(forrige)
    if (side === "sort" && forrige.sort !== t.sort) scrollTo({ top: 0, behavior: "instant" })
  }

  addEventListener("popstate", () => {
    const forrige = t
    t = M.lesAdresse(location.search)
    if (t.antall !== forrige.antall || t.enart !== forrige.enart) alle = D.sorter(t.antall, t.enart)
    const felt = $("#q")
    if (felt && felt.value.trim() !== t.q) felt.value = t.q
    tegn({ ny: true })
    synkValg(forrige)
  })

  // ============ DEN VALGTE SORTEN: panelet til høyre (klyngen eller flisene trekker seg mot venstre), på mobil et
  // ark fra bunnen over linjen med filtrene. Likt i begge visningene.
  const harPanel = () => Boolean($("#panel"))

  // ============ MENYEN. Under 1200 piksler flyter den alltid over innholdet, for ved siden av blir det for trangt.
  // Når den flyter over, lukkes den når man velger en sort, så menyen og panelet aldri dekker hver sin halvdel.
  const menyApen = () => rot.classList.contains("menyapen")
  const overModus = () => t.meny === "over" || innerWidth < 1200
  // Blomstene krymper akkurat så mye at de får plass ved siden av panelet.
  const maalScene = () => {
    const scene = $("#scene")
    const panel = $("#panel")
    if (!scene || !panel || smal.matches) return
    const b = scene.clientWidth
    scene.style.setProperty("--k", String(Math.max(0.35, Math.min(0.7, (b - panel.offsetWidth - 24) / b))))
  }
  const menyknapper = () => {
    for (const b of document.querySelectorAll("[data-menyknapp]")) b.setAttribute("aria-expanded", String(menyApen()))
  }
  const settMeny = (apen, { fokus = true, husk = true } = {}) => {
    if (!$("#meny")) return
    rot.classList.toggle("menyapen", apen)
    if (husk) localStorage.setItem(MENY, apen ? "apen" : "lukket")
    menyknapper()
    maalScene()
    if (!fokus) return
    if (apen) {
      $("#menytittel")?.focus({ preventScroll: true })
    } else {
      ;((menyOpner && document.querySelector(`[data-nokkel="${CSS.escape(menyOpner)}"]`)) || document.querySelector("[data-menyknapp]"))?.focus({ preventScroll: true })
    }
  }

  const synkValg = (forrige, start = false) => {
    if (!harPanel()) return
    if (t.sort) apnePanel(finnSort(t.sort), forrige, start)
    else if (forrige.sort || $("#scene.harvalg")) lukkPanel(forrige.sort)
  }

  const merkValgt = (handle) => {
    for (const a of document.querySelectorAll("[data-sort][aria-current]")) a.removeAttribute("aria-current")
    if (handle) document.querySelector(`#treff [data-sort="${CSS.escape(handle)}"]`)?.setAttribute("aria-current", "true")
  }

  const apnePanel = (s, forrige, start = false) => {
    if (!s) return
    const panel = $("#panel")
    const scene = $("#scene")
    const liste = synlige()
    const i = liste.findIndex((x) => x.handle === s.handle)
    const varApen = scene.classList.contains("harvalg")
    if (!smal.matches && overModus() && menyApen()) settMeny(false, { fokus: false, husk: false })
    panel.innerHTML = M.detalj(s, t, `<span class="teller">${i >= 0 ? `${i + 1} av ${liste.length}` : ""}</span>`)
    panel.hidden = false
    maalScene()
    if (varApen && forrige?.sort !== s.handle && !rolig) {
      panel.classList.remove("bytter")
      void panel.offsetWidth
      panel.classList.add("bytter")
    }
    merkValgt(s.handle)
    requestAnimationFrame(() => {
      scene.classList.add("harvalg")
      if (smal.matches) {
        $(".bakteppe").hidden = false
        rot.classList.add("valgapent")
      }
    })
    if (!start) panel.querySelector("#dnavn").focus({ preventScroll: true })
    if (!smal.matches && scene.getBoundingClientRect().top > innerHeight * 0.6) {
      scene.scrollIntoView({ behavior: rolig ? "instant" : "smooth", block: "start" })
    }
  }

  const lukkPanel = (handle) => {
    const panel = $("#panel")
    const scene = $("#scene")
    scene.classList.remove("harvalg")
    rot.classList.remove("valgapent")
    $(".bakteppe").hidden = true
    merkValgt(null)
    clearTimeout(lukkPanel.tid)
    lukkPanel.tid = setTimeout(() => {
      if (!scene.classList.contains("harvalg")) panel.hidden = true
    }, rolig ? 0 : 520)
    if (handle) document.querySelector(`#treff [data-sort="${CSS.escape(handle)}"]`)?.focus({ preventScroll: true })
  }

  const bla = (retning) => {
    const liste = synlige()
    if (!liste.length) return
    const i = liste.findIndex((x) => x.handle === t.sort)
    ga(M.adresse({ ...t, sort: liste[(i + retning + liste.length) % liste.length].handle }), { erstatt: true })
  }

  addEventListener("resize", () => {
    maalScene()
    if (harPanel() && t.sort) {
      $(".bakteppe").hidden = !smal.matches
      rot.classList.toggle("valgapent", smal.matches)
    }
  })

  // ============ LINJEN NEDERST (mobil). Trykk eller dra opp: arket med filtrene. Dra ned, trykk på linjen eller Esc:
  // tilbake til linjen. I arket er valgene et utkast til man trykker «Vis …».
  const ark = $("#ark")
  const arkApen = () => Boolean(ark?.classList.contains("apen"))
  const apneArk = () => {
    utkast = { ...t, sort: null }
    fokusForArk = document.activeElement
    sett($("#arkinnhold"), M.arkInnhold(alle, utkast))
    ark.classList.add("apen")
    ark.setAttribute("role", "dialog")
    ark.setAttribute("aria-modal", "true")
    $("#arkinnhold").inert = false
    $("#arklinje").setAttribute("aria-expanded", "true")
    $(".arkbak").hidden = false
    requestAnimationFrame(() => rot.classList.add("arkapent"))
  }
  const lukkArk = () => {
    ark.classList.remove("apen")
    ark.removeAttribute("role")
    ark.removeAttribute("aria-modal")
    $("#arkinnhold").inert = true
    $("#arklinje").setAttribute("aria-expanded", "false")
    rot.classList.remove("arkapent")
    utkast = null
    setTimeout(() => {
      if (!arkApen()) $(".arkbak").hidden = true
    }, rolig ? 0 : 400)
    const tilbake = fokusForArk?.dataset?.nokkel
    if (fokusForArk && fokusForArk !== document.body) {
      ;((tilbake && document.querySelector(`[data-nokkel="${CSS.escape(tilbake)}"]`)) || fokusForArk).focus?.({ preventScroll: true })
    } else {
      $("#arklinje").focus({ preventScroll: true })
    }
  }
  if (ark) $("#arkinnhold").inert = true

  // Dra i linjen. Arket følger fingeren, og slippes det mer enn 40 piksler opp (eller 60 ned), åpnes eller lukkes det.
  let dra = null
  let draFlyttet = false
  const linje = $("#arklinje")
  linje?.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return
    dra = { y: e.clientY, dy: 0, apen: arkApen(), lukket: ark.offsetHeight - linje.offsetHeight }
    linje.setPointerCapture(e.pointerId)
  })
  linje?.addEventListener("pointermove", (e) => {
    if (!dra) return
    dra.dy = e.clientY - dra.y
    if (Math.abs(dra.dy) < 6) return
    ark.classList.add("drar")
    const y = dra.apen ? Math.max(0, dra.dy) : Math.max(0, dra.lukket + Math.min(0, dra.dy))
    ark.style.transform = `translateY(${y}px)`
  })
  const slipp = () => {
    if (!dra) return
    const { dy, apen } = dra
    dra = null
    ark.classList.remove("drar")
    ark.style.transform = ""
    if (Math.abs(dy) < 6) return
    draFlyttet = true
    if (!apen && dy < -40) apneArk()
    else if (apen && dy > 60) lukkArk()
  }
  linje?.addEventListener("pointerup", slipp)
  linje?.addEventListener("pointercancel", slipp)

  // ============ INFORMASJONSKAPSLER: en liten pille nederst i midten til man har svart. Trykk: kortet med ja og nei.
  const kapsel = $("#kapsel")
  const visKapsel = () => {
    if (!kapsel) return
    const tving = t.ekstra.kapsel === "1"
    kapsel.hidden = !tving && Boolean(localStorage.getItem(KAPSEL))
  }

  // ============ KLIKK
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const el = e.target.closest("[data-sort], [data-utkast], [data-arkvis], [data-arkfjern], [data-lukkark], [data-arklinje], [data-menyknapp], [data-lukkmeny], [data-lukkvalg], [data-bla], [data-folg], [data-kapsel], [data-kapselsvar], [data-kapseligjen], a[href]")
    // Flyter menyen over innholdet, lukker et trykk utenfor den. Trykket gjør det det ellers skulle.
    if (menyApen() && overModus() && !smal.matches && !e.target.closest("#meny, [data-menyknapp], .styring")) settMeny(false, { fokus: false, husk: false })
    if (!el) return
    const d = el.dataset
    if (d.sort !== undefined && harPanel() && el.closest("#treff")) {
      e.preventDefault()
      if (t.sort === d.sort) ga(M.adresse({ ...t, sort: null }))
      else ga(M.adresse({ ...t, sort: d.sort }), { erstatt: Boolean(t.sort) })
    } else if (d.arklinje !== undefined) {
      if (draFlyttet) {
        draFlyttet = false
        return
      }
      if (arkApen()) lukkArk()
      else apneArk()
    } else if (d.utkast !== undefined) {
      const [g, v] = d.utkast.split(":")
      utkast = M.medVerdi(utkast, g, v)
      sett($("#arkinnhold"), M.arkInnhold(alle, utkast))
      document.querySelector(`[data-nokkel="ark-${CSS.escape(d.utkast)}"]`)?.focus({ preventScroll: true })
    } else if (d.arkvis !== undefined) {
      const href = M.adresse(utkast)
      fokusForArk = null
      lukkArk()
      ga(href)
    } else if (d.arkfjern !== undefined) {
      utkast = M.nullstilt(utkast)
      sett($("#arkinnhold"), M.arkInnhold(alle, utkast))
      $("[data-arkvis]")?.focus()
    } else if (d.lukkark !== undefined) {
      lukkArk()
    } else if (d.menyknapp !== undefined) {
      menyOpner = d.nokkel
      settMeny(!menyApen())
    } else if (d.lukkmeny !== undefined) {
      settMeny(false)
    } else if (d.lukkvalg !== undefined) {
      ga(M.adresse({ ...t, sort: null }))
    } else if (d.bla !== undefined) {
      bla(+d.bla)
    } else if (d.folg !== undefined) {
      const på = el.getAttribute("aria-pressed") !== "true"
      el.setAttribute("aria-pressed", String(på))
      el.querySelector("span").textContent = på ? "Følger" : "Følg"
    } else if (d.kapsel !== undefined) {
      const kortet = $("#kapselkort")
      kortet.hidden = !kortet.hidden
      el.setAttribute("aria-expanded", String(!kortet.hidden))
      kapsel.classList.toggle("apen", !kortet.hidden)
      if (!kortet.hidden) kortet.querySelector("button").focus()
    } else if (d.kapselsvar !== undefined) {
      localStorage.setItem(KAPSEL, d.kapselsvar)
      kapsel.hidden = true
      kapsel.classList.remove("apen")
      $("#kapselkort").hidden = true
    } else if (d.kapseligjen !== undefined) {
      localStorage.removeItem(KAPSEL)
      kapsel.hidden = false
    } else if (el.matches("a[href]")) {
      const href = el.getAttribute("href")
      if (href.startsWith("?")) {
        e.preventDefault()
        ga(href, { erstatt: Boolean(el.closest(".styring")) })
      } else if (href === "#") {
        e.preventDefault()
      }
    }
  })

  // ============ TASTATUR: Esc lukker det øverste som er åpent. Piltastene blar i den valgte sorten. Tab blir i arkene.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (kapsel && !$("#kapselkort").hidden) {
        $("#kapselkort").hidden = true
        kapsel.classList.remove("apen")
        $("[data-kapsel]").setAttribute("aria-expanded", "false")
        $("[data-kapsel]").focus()
      } else if (arkApen()) lukkArk()
      else if (menyApen() && !smal.matches && (document.activeElement?.closest("#meny") || !t.sort)) settMeny(false)
      else if (t.sort && side !== "sort") ga(M.adresse({ ...t, sort: null }))
      return
    }
    if (document.activeElement?.closest("#panel") && !e.target.matches("input, select, textarea") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault()
      bla(e.key === "ArrowLeft" ? -1 : 1)
      return
    }
    if (e.key === "Tab") {
      const felle = arkApen() ? ark : smal.matches && t.sort && harPanel() ? $("#panel") : null
      if (!felle) return
      const mulige = [...felle.querySelectorAll("a[href], button:not([disabled]), [tabindex='0']")].filter((x) => x.offsetParent)
      if (!mulige.length) return
      const forste = mulige[0]
      const siste = mulige[mulige.length - 1]
      if (e.shiftKey && document.activeElement === forste) {
        e.preventDefault()
        siste.focus()
      } else if (!e.shiftKey && document.activeElement === siste) {
        e.preventDefault()
        forste.focus()
      } else if (!felle.contains(document.activeElement)) {
        e.preventDefault()
        forste.focus()
      }
    }
  })

  // ============ SØKET: den første bokstaven gir et nytt punkt i historikken, resten erstatter det.
  const felt = $("#q")
  if (felt) {
    let tid
    const sok = () => {
      const q = felt.value.trim()
      if (q !== t.q) ga(M.adresse({ ...t, q, sort: null }), { erstatt: Boolean(t.q) })
    }
    felt.addEventListener("input", () => {
      clearTimeout(tid)
      tid = setTimeout(sok, 200)
    })
    felt.form.addEventListener("submit", (e) => {
      e.preventDefault()
      clearTimeout(tid)
      sok()
    })
    felt.value = t.q
  }

  // ============ STYRINGEN for skissen beholder det som er valgt.
  const styring = () => {
    for (const a of document.querySelectorAll("[data-antall]")) {
      a.href = M.adresse({ ...t, antall: +a.dataset.antall })
      a.toggleAttribute("aria-current", t.antall === +a.dataset.antall)
    }
    for (const a of document.querySelectorAll("[data-filtre]")) {
      a.href = M.adresse({ ...t, filtre: a.dataset.filtre })
      a.toggleAttribute("aria-current", t.filtre === a.dataset.filtre)
    }
    for (const a of document.querySelectorAll(".styring [data-meny]")) {
      a.href = M.adresse({ ...t, meny: a.dataset.meny })
      a.toggleAttribute("aria-current", t.meny === a.dataset.meny)
    }
    for (const a of document.querySelectorAll(".styring [data-rad]")) {
      a.href = M.adresse({ ...t, rad: a.dataset.rad })
      a.toggleAttribute("aria-current", t.rad === a.dataset.rad)
    }
    for (const a of document.querySelectorAll("[data-enart]")) {
      const en = a.dataset.enart === "1"
      a.href = M.adresse({ ...t, enart: en, valg: M.utenGruppe(t, "art").valg })
      a.toggleAttribute("aria-current", t.enart === en)
    }
  }

  tegn()
  visKapsel()
  synkValg(M.lesAdresse(""), true)
})()

// RUNDE 16: det som skjer i nettleseren i skissene av plantebiblioteket. Søk, filtre, arket på mobil, den valgte sorten
// og 13, 60 eller 300 sorter. Alt står i adressen: pushState når man velger noe, replaceState mens man skriver.
// Markeringen kommer fra bibliotek-mal.js og bibliotek-sider.js. Uten skript står sidene som lag-bibliotek.js skrev dem.

(() => {
  const M = globalThis.BIBMAL
  const S = globalThis.BIBSIDER
  const D = globalThis.BIB
  const rot = document.documentElement
  const r = +rot.dataset.retning
  const side = rot.dataset.side
  const smal = matchMedia("(max-width: 900px)")
  const rolig = rot.classList.contains("rolig")
  const $ = (s) => document.querySelector(s)

  let t = M.lesAdresse(location.search)
  let alle = D.sorter(t.antall)
  let utkast = null
  let apenPop = null
  let flereApen = false
  let fokusForArk = null

  // Bytter innholdet bare når det er endret. Sier om det ble byttet.
  const sett = (el, html) => {
    if (!el || el.innerHTML === html) return false
    el.innerHTML = html
    return true
  }

  const synlige = () => M.ordne(M.treff(alle, t), r === 3 ? t.rekkefolge : "farge")

  const finnSort = (handle) => alle.find((s) => s.handle === handle) || D.sorter(300).find((s) => s.handle === handle)

  // ============ TEGN SIDEN PÅ NYTT ut fra tilstanden
  const tegn = ({ ny = false } = {}) => {
    const fokus = document.activeElement?.dataset?.nokkel
    if (side === "oversikt") {
      sett($("#filtre"), r === 1 ? M.filtre1(alle, t) : r === 2 ? M.filtre2(alle, t) : M.filtre3(alle, t))
      if (r === 1) sett($("#flereinn"), M.flere1(alle, t))
      if (r === 3) {
        sett($("#kalender"), M.kalender(alle, t))
        sett($(".mobillinje"), `${M.filterknapp(t)}<p class="antall" id="antall" role="status">${M.antallTekst(M.treff(alle, t).length, alle.length)}</p>`)
      }
      sett($("#valgte"), M.valgte(t))
      const byttet = sett($("#treff"), r === 1 ? M.treff1(alle, t) : r === 2 ? M.treff2(alle, t) : M.treff3(alle, t))
      if (byttet && ny) animerInn()
    } else if (side === "slekt") {
      if (sett($("#innhold"), S.slekt[r](t, alle)) && ny) animerInn()
    } else if (side === "sort") {
      const s = finnSort(t.sort) || alle[0]
      if (sett($("#side"), S.sort[r](s, t, alle))) {
        document.title = document.title.replace(/^[^·]+/, `${s.fullt} `)
      }
    }
    const antall = $("#antall")
    if (antall) antall.textContent = M.antallTekst(M.treff(alle, t).length, alle.length)
    const valgt = $("#rekkefolge")
    if (valgt) valgt.value = t.rekkefolge
    const flere = $("[data-flere]")
    if (flere) {
      flere.setAttribute("aria-expanded", String(flereApen))
      $("#flere").hidden = !flereApen
    }
    if (apenPop) apnePop(apenPop, false)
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

  // Nye treff toner inn, de første litt før de siste. Bare opasitet og transform.
  const animerInn = () => {
    if (rolig) return
    const el = $("#treff") || $("#innhold")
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
    if (t.antall !== forrige.antall) alle = D.sorter(t.antall)
    history[erstatt ? "replaceState" : "pushState"](null, "", url.pathname + url.search)
    tegn({ ny: true })
    synkValg(forrige)
    if (side === "sort" && forrige.sort !== t.sort) scrollTo({ top: 0, behavior: "instant" })
  }

  addEventListener("popstate", () => {
    const forrige = t
    t = M.lesAdresse(location.search)
    if (t.antall !== forrige.antall) alle = D.sorter(t.antall)
    const felt = $("#q")
    if (felt && felt.value.trim() !== t.q) felt.value = t.q
    tegn({ ny: true })
    synkValg(forrige)
  })

  // ============ DEN VALGTE SORTEN
  // 1: panelet til høyre (klyngen trekker seg mot venstre), på mobil arket fra bunnen. 3: raden åpner seg under flisen.
  const harPanel = () => Boolean($("#panel"))
  const harDetalj = () => r === 3 && side !== "sort"

  // start: siden åpnes med ?sort= i adressen. Da får sorten ikke fokus, for ingen har trykket på noe.
  const synkValg = (forrige, start = false) => {
    if (side === "sort") return
    if (harPanel()) {
      if (t.sort) apnePanel(finnSort(t.sort), forrige, start)
      else if (forrige.sort || $("#scene.harvalg")) lukkPanel(forrige.sort)
    } else if (harDetalj()) {
      if (t.sort) apneDetalj(finnSort(t.sort), forrige.sort !== t.sort, start)
      else if (forrige.sort) lukkDetalj(forrige.sort)
    }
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
    const plass = i >= 0 ? `<span class="teller">${i + 1} av ${liste.length}</span>` : "<span class=\"teller\"></span>"
    const var_apen = scene.classList.contains("harvalg")
    panel.innerHTML = M.detalj(s, t, r, plass)
    panel.hidden = false
    if (var_apen && forrige?.sort !== s.handle && !rolig) {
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
    // På stor skjerm skal panelet synes. Står scenen under skjermkanten, ruller vi den fram.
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

  const apneDetalj = (s, nyttValg, start = false) => {
    document.querySelector(".r3-detalj")?.remove()
    if (!s) return
    const ul = $("#treff .fliser")
    if (!ul) return
    const lis = [...ul.children]
    const idx = lis.findIndex((li) => li.querySelector(`[data-sort="${CSS.escape(s.handle)}"]`))
    if (idx < 0) return
    const kol = getComputedStyle(ul).gridTemplateColumns.split(" ").length
    const slutt = Math.min(lis.length - 1, Math.floor(idx / kol) * kol + kol - 1)
    const li = document.createElement("li")
    li.className = "r3-detalj"
    li.style.setProperty("--pil", `${((idx % kol) + 0.5) / kol * 100}%`)
    li.innerHTML = M.detalj3(s, t)
    lis[slutt].after(li)
    merkValgt(s.handle)
    if (nyttValg) {
      if (!start) li.querySelector("#dnavn").focus({ preventScroll: true })
      const b = li.getBoundingClientRect()
      if (b.bottom > innerHeight || b.top < 0) li.scrollIntoView({ behavior: rolig ? "instant" : "smooth", block: smal.matches ? "start" : "nearest" })
    }
  }

  const lukkDetalj = (handle) => {
    document.querySelector(".r3-detalj")?.remove()
    merkValgt(null)
    if (handle) document.querySelector(`#treff [data-sort="${CSS.escape(handle)}"]`)?.focus({ preventScroll: true })
  }

  const bla = (retning) => {
    const liste = synlige()
    if (!liste.length) return
    const i = liste.findIndex((x) => x.handle === t.sort)
    const neste = liste[(i + retning + liste.length) % liste.length]
    ga(M.adresse({ ...t, sort: neste.handle }), { erstatt: true })
  }

  // Raden må regnes ut på nytt når bredden endres.
  let rtid
  addEventListener("resize", () => {
    clearTimeout(rtid)
    rtid = setTimeout(() => {
      if (harDetalj() && t.sort) apneDetalj(finnSort(t.sort), false)
      if (harPanel() && t.sort) {
        $(".bakteppe").hidden = !smal.matches
        rot.classList.toggle("valgapent", smal.matches)
      }
    }, 150)
  })

  // ============ ARKET MED FILTRENE (mobil). Valgene er et utkast til man trykker «Vis …».
  const apneArk = (gruppe) => {
    utkast = { ...t, sort: null, vis: 1 }
    const ark = $("#ark")
    fokusForArk = document.activeElement
    sett($("#arkinnhold"), M.arkInnhold(alle, utkast))
    ark.hidden = false
    rot.classList.add("arkapent")
    requestAnimationFrame(() => ark.classList.add("apen"))
    if (gruppe) $(`#a-${gruppe}`)?.scrollIntoView({ block: "start" })
    ark.querySelector(".lukk").focus()
  }
  const lukkArk = () => {
    const ark = $("#ark")
    ark.classList.remove("apen")
    rot.classList.remove("arkapent")
    utkast = null
    setTimeout(() => {
      if (!ark.classList.contains("apen")) ark.hidden = true
    }, rolig ? 0 : 420)
    const tilbake = fokusForArk?.dataset?.nokkel
    ;(tilbake && document.querySelector(`[data-nokkel="${CSS.escape(tilbake)}"]`) || fokusForArk)?.focus?.({ preventScroll: true })
  }

  // ============ NEDTREKK (retning 2, stor skjerm)
  const apnePop = (id, fokus = true) => {
    for (const b of document.querySelectorAll("[data-pop]")) {
      const på = b.dataset.pop === id
      b.setAttribute("aria-expanded", String(på))
      const flate = document.getElementById(b.getAttribute("aria-controls"))
      if (flate) flate.hidden = !på
      if (på && fokus) flate?.querySelector("a, button")?.focus()
    }
    apenPop = id
  }
  const lukkPop = () => {
    if (!apenPop) return
    const knapp = document.querySelector(`[data-pop="${apenPop}"]`)
    apnePop("__ingen__", false)
    apenPop = null
    return knapp
  }

  // ============ KLIKK
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const el = e.target.closest("[data-sort], [data-utkast], [data-arkvis], [data-arkfjern], [data-lukkark], [data-apne-ark], [data-flere], [data-pop], [data-lukkvalg], [data-bla], [data-hylle], [data-folg], [data-bilde], a[href]")
    if (apenPop && !e.target.closest(".pop")) lukkPop()
    if (!el) return
    const d = el.dataset
    if (d.sort !== undefined && (harPanel() || harDetalj()) && el.closest("#treff")) {
      e.preventDefault()
      if (t.sort === d.sort) ga(M.adresse({ ...t, sort: null }))
      else ga(M.adresse({ ...t, sort: d.sort }), { erstatt: Boolean(t.sort) })
    } else if (d.utkast !== undefined) {
      const [g, v] = d.utkast.split(":")
      utkast = M.medVerdi(utkast, g, v)
      sett($("#arkinnhold"), M.arkInnhold(alle, utkast))
      document.querySelector(`[data-nokkel="ark-${CSS.escape(d.utkast)}"]`)?.focus({ preventScroll: true })
    } else if (d.arkvis !== undefined) {
      const href = M.adresse(utkast)
      lukkArk()
      ga(href)
    } else if (d.arkfjern !== undefined) {
      utkast = M.nullstilt(utkast)
      sett($("#arkinnhold"), M.arkInnhold(alle, utkast))
      $("[data-arkvis]")?.focus()
    } else if (d.lukkark !== undefined) {
      lukkArk()
    } else if (d.apneArk !== undefined) {
      apneArk()
    } else if (d.flere !== undefined) {
      flereApen = !flereApen
      el.setAttribute("aria-expanded", String(flereApen))
      $("#flere").hidden = !flereApen
    } else if (d.pop !== undefined) {
      if (smal.matches) apneArk(d.pop)
      else if (apenPop === d.pop) lukkPop()
      else apnePop(d.pop)
    } else if (d.lukkvalg !== undefined) {
      ga(M.adresse({ ...t, sort: null }))
    } else if (d.bla !== undefined) {
      bla(+d.bla)
    } else if (d.hylle !== undefined) {
      const liste = el.closest(".hylle").querySelector(".hylleliste")
      liste.scrollBy({ left: +d.hylle * liste.clientWidth * 0.8, behavior: rolig ? "instant" : "smooth" })
    } else if (d.folg !== undefined) {
      const på = el.getAttribute("aria-pressed") !== "true"
      el.setAttribute("aria-pressed", String(på))
      el.querySelector("span").textContent = på ? "Følger" : "Følg"
    } else if (d.bilde !== undefined) {
      const stor = $(".s3stor img")
      if (stor) stor.src = d.bilde
      for (const b of document.querySelectorAll("[data-bilde]")) b.setAttribute("aria-pressed", String(b === el))
    } else if (el.matches("a[href]")) {
      const href = el.getAttribute("href")
      if (href.startsWith("?")) {
        e.preventDefault()
        // Styringen bytter antall eller filtre: da lastes siden ikke på nytt, men tilstanden byttes.
        ga(href, { erstatt: Boolean(el.closest(".styring")) })
      } else if (href === "#") {
        e.preventDefault()
      }
    }
  })

  // ============ TASTATUR: Esc lukker det som er åpent, piltastene blar i den valgte sorten. Tab blir i arket.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (utkast) lukkArk()
      else if (apenPop) lukkPop()?.focus()
      else if (flereApen && document.activeElement?.closest("#flere")) {
        flereApen = false
        $("#flere").hidden = true
        $("[data-flere]").setAttribute("aria-expanded", "false")
        $("[data-flere]").focus()
      } else if (t.sort && side !== "sort") ga(M.adresse({ ...t, sort: null }))
      return
    }
    const iValg = document.activeElement?.closest("#panel, .r3-detalj")
    if (iValg && !e.target.matches("input, select, textarea") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault()
      bla(e.key === "ArrowLeft" ? -1 : 1)
      return
    }
    if (e.key === "Tab") {
      const felle = utkast ? $(".arkinn") : smal.matches && t.sort && harPanel() ? $("#panel") : null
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

  // ============ SØKET følger adressen mens man skriver (replaceState, så tilbakeknappen ikke går bokstav for bokstav).
  const felt = $("#q")
  if (felt) {
    let tid
    // Den første bokstaven gir et nytt punkt i historikken, resten erstatter det. Da går tilbakeknappen til før søket.
    const sok = () => {
      const q = felt.value.trim()
      if (q !== t.q) ga(M.adresse({ ...t, q, sort: null, vis: 1 }), { erstatt: Boolean(t.q) })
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
  }
  $("#rekkefolge")?.addEventListener("change", (e) => ga(M.adresse({ ...t, rekkefolge: e.target.value, vis: 1 }), { erstatt: true }))

  // ============ STYRINGEN for skissen beholder det som er valgt når man bytter antall eller filtre.
  const styring = () => {
    for (const a of document.querySelectorAll("[data-antall]")) {
      a.href = M.adresse({ ...t, antall: +a.dataset.antall, vis: 1 })
      a.toggleAttribute("aria-current", t.antall === +a.dataset.antall)
    }
    for (const a of document.querySelectorAll("[data-filtre]")) {
      a.href = M.adresse({ ...t, filtre: a.dataset.filtre })
      a.toggleAttribute("aria-current", t.filtre === a.dataset.filtre)
    }
  }

  const felt0 = $("#q")
  if (felt0) felt0.value = t.q
  tegn()
  synkValg(M.lesAdresse(""), true)
})()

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
  // Står ikke visningen i adressen, brukes den man valgte sist (Foto er standard). Den skrives inn i adressen, så
  // lenken kan deles.
  if (!t.visning && side !== "sort") {
    const husket = localStorage.getItem(HUSK)
    if (husket === "hoder") {
      t = { ...t, visning: "hoder" }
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

  // ============ FLYT (FLIP): mål hvor blomstene står, gjør endringen, mål igjen, og la hver blomst gli fra det gamle
  // stedet til det nye med transform. Samme varighet og kurve som klyngen på forsiden når den gir plass til panelet
  // (forside.css: transform .62s cubic-bezier(.2, .8, .2, 1)). Brukes når menyen og panelet åpnes og lukkes, og når et
  // filter endres. Med mindre bevegelse byttes alt bare.
  const VARIGHET = 620
  const KURVE = "cubic-bezier(.2, .8, .2, 1)"
  // Over så mange blomster på skjermen samtidig glir de ikke, de bare bytter plass. Bare de som er synlige (pluss en
  // margin) telles og animeres, så 300 sorter koster det samme som en full skjerm. Grensen er satt romslig ut fra
  // målingen i rapporten (◇ ikke målt på en svak telefon).
  const GRENSE = 120
  const blomster = () => document.querySelectorAll("#treff [data-sort]")
  const iSyne = (r) => r.width > 0 && r.bottom > -150 && r.top < innerHeight + 150
  // Blokkene som ikke er blomster, men flytter seg med dem: raden med valgte filtre, fanene, overskriftene i
  // fargegruppene, «Vis flere» og det tomme resultatet.
  const BLOKKER = ".arbeidinn > :not(.scene), #treff .fargebolk > h2, #treff .resten > summary, #treff > .tomt"
  let foerNa = null
  const maal = () => {
    const kart = new Map()
    for (const el of blomster()) {
      const r = el.getBoundingClientRect()
      if (iSyne(r)) kart.set(el.dataset.sort, r)
    }
    for (const el of document.querySelectorAll(BLOKKER)) kart.set(el, el.getBoundingClientRect())
    return kart
  }
  const animer = (foer) => {
    let n = 0
    for (const el of blomster()) {
      for (const a of el.getAnimations()) a.cancel()
      const r = el.getBoundingClientRect()
      if (!iSyne(r)) continue
      const a = foer.get(el.dataset.sort)
      if (!a) {
        // Ny i lista: toner inn litt etter at de andre har begynt å gli, de første først.
        el.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 200 + Math.min(n++, 12) * 18, easing: KURVE, fill: "backwards" })
        continue
      }
      const s = a.width / r.width
      const dx = a.left - r.left
      const dy = a.top - r.top
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(s - 1) < 0.005) continue
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: "none" }], { duration: VARIGHET, easing: KURVE })
    }
    for (const el of document.querySelectorAll(BLOKKER)) {
      for (const a of el.getAnimations()) a.cancel()
      const a = foer.get(el)
      const r = el.getBoundingClientRect()
      if (!a || el.dataset.byttet) {
        delete el.dataset.byttet
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 160, easing: "ease", fill: "backwards" })
        continue
      }
      const dx = a.left - r.left
      const dy = a.top - r.top
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: VARIGHET, easing: KURVE })
    }
  }
  // Kjører endre() inne i en flyt. Ligger vi allerede i en (filteret lukker samtidig panelet), blir det én bevegelse.
  const flyt = (endre) => {
    if (foerNa) return endre()
    let synlig = 0
    if (!rolig) for (const el of blomster()) if (iSyne(el.getBoundingClientRect()) && ++synlig > GRENSE) break
    const glir = !rolig && synlig <= GRENSE
    foerNa = glir ? maal() : new Map()
    const foer = foerNa
    try {
      endre()
    } finally {
      foerNa = null
    }
    if (glir) animer(foer)
  }

  // Blomster som filtreres bort, legges i et eget lag der de sto, og toner og krymper ut der.
  const spokelag = () => $(".spokelag") || document.body.appendChild(Object.assign(document.createElement("div"), { className: "spokelag" }))
  const spokelse = (li, r) => {
    const stil = getComputedStyle(li)
    for (const v of ["--r", "--s", "--t", "--t2"]) li.style.setProperty(v, stil.getPropertyValue(v))
    Object.assign(li.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, transform: "none" })
    li.querySelector("[data-sort]")?.removeAttribute("aria-current")
    spokelag().append(li)
    li.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.88)" }], { duration: 220, easing: "ease-out", fill: "forwards" }).finished.then(() => li.remove(), () => li.remove())
  }

  // TREFFENE uten å blinke. Før byttet innerHTML hele lista, så hvert bilde ble laget på nytt, og klassen .kommer
  // startet en inntoning på alle blomstene hver gang. Nå beholder hver sort som blir stående, sitt element (og sitt
  // bilde), og bare de nye lages.
  let sisteTreff = null
  const utenLat = (html) => html.replaceAll(" loading=\"lazy\"", "")
  const oppdaterTreff = (html) => {
    const treff = $("#treff")
    if (!treff || html === sisteTreff) return
    sisteTreff = html
    const mal = document.createElement("template")
    mal.innerHTML = html
    const gamle = new Map([...blomster()].map((a) => [a.dataset.sort, a.closest("li")]))
    for (const a of mal.content.querySelectorAll("[data-sort]")) {
      const li = a.closest("li")
      const gammel = gamle.get(a.dataset.sort)
      // Bare samme slags blomst gjenbrukes: et hode blir ikke en flis når visningen byttes.
      if (!gammel || gammel.className !== li.className) continue
      gamle.delete(a.dataset.sort)
      gammel.setAttribute("style", li.getAttribute("style") || "")
      // Har innholdet i flisen endret seg (for eksempel linjen under navnet), byttes innholdet i lenken. Ellers står
      // bildet urørt. loading="lazy" følger plassen i lista og teller ikke som en endring.
      const lenke = gammel.querySelector("[data-sort]")
      if (utenLat(lenke.innerHTML) !== utenLat(a.innerHTML)) lenke.replaceChildren(...a.childNodes)
      li.replaceWith(gammel)
    }
    // Overskriftene i fargegruppene og krediteringen gjenbrukes også, så de glir i stedet for å tone inn på nytt.
    for (const h of mal.content.querySelectorAll(".fargebolk > h2[id]")) {
      const gammel = treff.querySelector(`#${CSS.escape(h.id)}`)
      if (!gammel) continue
      if (gammel.innerHTML !== h.innerHTML) gammel.innerHTML = h.innerHTML
      h.replaceWith(gammel)
    }
    const ny = mal.content.querySelector(":scope > .tomt")
    const gammel = treff.querySelector(":scope > .tomt")
    if (ny && gammel) {
      if (gammel.innerHTML !== ny.innerHTML) gammel.innerHTML = ny.innerHTML
      ny.replaceWith(gammel)
    }
    for (const [sort, li] of gamle) {
      const r = foerNa?.get(sort)
      if (r) spokelse(li, r)
    }
    treff.replaceChildren(mal.content)
  }

  // Som sett(), men en blokk som får nytt innhold midt i en flyt, toner inn i stedet for å stå over blomstene som
  // ennå ikke har glidd unna.
  const byttet = (el, html) => {
    if (sett(el, html) && foerNa?.size) el.dataset.byttet = "1"
  }

  // ============ TEGN SIDEN PÅ NYTT ut fra tilstanden
  const tegn = () => {
    const fokus = document.activeElement?.dataset?.nokkel
    rot.dataset.visning = M.visning(t)
    if (side === "oversikt") {
      sett($("#filtre"), M.filtre(alle, t))
      sett($("#menyinn"), M.meny(alle, t))
      sett($("#toppknapp"), M.toppknapp(t))
      byttet($("#valgte"), M.valgte(t))
      const bryter = $(".topp1 .visbryter")
      if (bryter && bryter.outerHTML !== M.bryter(t)) bryter.outerHTML = M.bryter(t)
      oppdaterTreff(M.treffliste(alle, t))
    } else if (side === "slekt") {
      // Slektssiden byttes del for del, så blomstene beholder elementene sine her også.
      const d = S.slektDeler(t, alle)
      sett($("#slekthode"), d.hode)
      sett($("#faner"), d.faner)
      sett($("#menyinn"), d.meny)
      byttet($("#valgte"), d.valgte)
      oppdaterTreff(d.treff)
      sett($("#omarter"), d.om)
    } else if (side === "sort") {
      const s = finnSort(t.sort) || alle[0]
      if (sett($("#side"), S.sort(s, t, alle))) document.title = document.title.replace(/^[^·]+/, `${s.fullt} `)
      forberedGalleri()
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
    flyt(() => {
      tegn()
      synkValg(forrige)
    })
    if (side === "sort" && forrige.sort !== t.sort) scrollTo({ top: 0, behavior: "instant" })
  }

  addEventListener("popstate", () => {
    const forrige = t
    t = M.lesAdresse(location.search)
    if (t.antall !== forrige.antall || t.enart !== forrige.enart) alle = D.sorter(t.antall, t.enart)
    const felt = $("#q")
    if (felt && felt.value.trim() !== t.q) felt.value = t.q
    flyt(() => {
      tegn()
      synkValg(forrige)
    })
  })

  // ============ DEN VALGTE SORTEN: panelet til høyre (klyngen eller flisene trekker seg mot venstre), på mobil et
  // ark fra bunnen over linjen med filtrene. Likt i begge visningene.
  const harPanel = () => Boolean($("#panel"))

  // ============ MENYEN. Under 1200 piksler flyter den alltid over innholdet, for ved siden av blir det for trangt.
  // Når den flyter over, lukkes den når man velger en sort, så menyen og panelet aldri dekker hver sin halvdel.
  const menyApen = () => rot.classList.contains("menyapen")
  const overModus = () => t.meny === "over" || innerWidth < 1200
  const menyknapper = () => {
    for (const b of document.querySelectorAll("[data-menyknapp]")) b.setAttribute("aria-expanded", String(menyApen()))
  }
  const settMeny = (apen, { fokus = true, husk = true } = {}) => {
    if (!$("#meny")) return
    flyt(() => rot.classList.toggle("menyapen", apen))
    if (husk) localStorage.setItem(MENY, apen ? "apen" : "lukket")
    menyknapper()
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
    clearTimeout(lukkPanel.tid)
    panel.classList.remove("ut")
    panel.style.top = ""
    panel.hidden = false
    if (varApen && forrige?.sort !== s.handle && !rolig) {
      panel.classList.remove("bytter")
      void panel.offsetWidth
      panel.classList.add("bytter")
    }
    merkValgt(s.handle)
    // Panelet tegnes først lukket (utenfor, gjennomsiktig), så det har noe å gli fra. Så får scenen panelspalten, og
    // blomstene glir til sin nye plass i samme bevegelse.
    void panel.offsetWidth
    flyt(() => scene.classList.add("harvalg"))
    if (smal.matches) {
      $(".bakteppe").hidden = false
      rot.classList.add("valgapent")
    }
    if (!start) panel.querySelector("#dnavn").focus({ preventScroll: true })
    if (!smal.matches && scene.getBoundingClientRect().top > innerHeight * 0.6) {
      scene.scrollIntoView({ behavior: rolig ? "instant" : "smooth", block: "start" })
    }
  }

  const lukkPanel = (handle) => {
    const panel = $("#panel")
    const scene = $("#scene")
    // Panelet legger seg oppå høyre kant der det sto, og glir ut, mens blomstene glir inn på plassen det hadde.
    const over = panel.getBoundingClientRect().top - scene.getBoundingClientRect().top
    flyt(() => {
      scene.classList.remove("harvalg")
      if (smal.matches || panel.hidden) return
      panel.style.top = `${over}px`
      panel.classList.add("ut")
    })
    rot.classList.remove("valgapent")
    $(".bakteppe").hidden = true
    merkValgt(null)
    clearTimeout(lukkPanel.tid)
    lukkPanel.tid = setTimeout(() => {
      if (scene.classList.contains("harvalg")) return
      panel.hidden = true
      panel.classList.remove("ut")
      panel.style.top = ""
    }, rolig ? 0 : VARIGHET)
    if (handle) document.querySelector(`#treff [data-sort="${CSS.escape(handle)}"]`)?.focus({ preventScroll: true })
  }

  const bla = (retning) => {
    const liste = synlige()
    if (!liste.length) return
    const i = liste.findIndex((x) => x.handle === t.sort)
    ga(M.adresse({ ...t, sort: liste[(i + retning + liste.length) % liste.length].handle }), { erstatt: true })
  }

  addEventListener("resize", () => {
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
    for (const a of document.querySelectorAll(".styring [data-under]")) {
      a.href = M.adresse({ ...t, under: a.dataset.under })
      a.toggleAttribute("aria-current", t.under === a.dataset.under)
    }
    for (const a of document.querySelectorAll("[data-enart]")) {
      const en = a.dataset.enart === "1"
      a.href = M.adresse({ ...t, enart: en, valg: M.utenGruppe(t, "art").valg })
      a.toggleAttribute("aria-current", t.enart === en)
    }
  }

  // ============ GALLERIET på sortssiden. Piler, småbilder, piltaster når rammen har fokus, og sveip. Bare bildet som
  // vises, er lastet fra starten. Når det står, lastes det neste og det forrige, så de er klare ved trykk. Et nytt bilde
  // byttes inn først når det er dekodet, og toner over det gamle i rammen, som har fast høyde.
  const lastInn = (fig) => {
    const img = fig?.querySelector("img[data-src]")
    if (!img) return
    img.src = img.dataset.src
    img.removeAttribute("data-src")
  }
  const naboerAv = (g, i) => {
    const alle = g.querySelectorAll(".gbilde")
    lastInn(alle[(i + 1) % alle.length])
    lastInn(alle[(i - 1 + alle.length) % alle.length])
  }
  const forberedGalleri = () => {
    const g = $(".galleri.flere")
    if (!g) return
    const forst = g.querySelector(".gbilde.na img")
    const klar = () => naboerAv(g, 0)
    if (forst.complete) (window.requestIdleCallback || setTimeout)(klar)
    else forst.addEventListener("load", klar, { once: true })
  }
  const visBilde = async (g, i) => {
    const alle = g.querySelectorAll(".gbilde")
    const n = alle.length
    const ny = (i + n) % n
    const forrige = g.querySelector(".gbilde.na")
    const neste = alle[ny]
    if (forrige === neste) return
    g.dataset.mal = ny
    lastInn(neste)
    await neste.querySelector("img").decode().catch(() => {})
    // Trykker man flere ganger fort, er det bare det siste valget som vises.
    if (+g.dataset.mal !== ny) return
    forrige.classList.remove("na")
    forrige.setAttribute("aria-hidden", "true")
    neste.classList.add("na")
    neste.removeAttribute("aria-hidden")
    const teller = g.querySelector(".gteller")
    teller.firstElementChild.textContent = `${ny + 1} av ${n}`
    teller.lastElementChild.textContent = `: ${g.querySelectorAll(".gsmabilde")[ny].dataset.rolle}`
    for (const b of g.querySelectorAll(".gsmabilde")) {
      if (+b.dataset.gvelg === ny) b.setAttribute("aria-current", "true")
      else b.removeAttribute("aria-current")
    }
    naboerAv(g, ny)
  }
  const naaIndeks = (g) => +g.querySelector(".gbilde.na").dataset.i
  let sveipetTid = 0
  document.addEventListener("click", (e) => {
    const bla = e.target.closest("[data-gbla]")
    const velg = e.target.closest("[data-gvelg]")
    const g = (bla || velg)?.closest(".galleri")
    // Et sveip som startet på en pil, har allerede bladd. Klikket som følger, teller ikke.
    if (!g || (bla && performance.now() - sveipetTid < 400)) return
    visBilde(g, bla ? naaIndeks(g) + +bla.dataset.gbla : +velg.dataset.gvelg)
  })
  document.addEventListener("keydown", (e) => {
    const ramme = e.target.closest?.(".galleri.flere .gramme")
    if (!ramme || e.target !== ramme) return
    const g = ramme.closest(".galleri")
    const n = g.querySelectorAll(".gbilde").length
    const til = { ArrowLeft: naaIndeks(g) - 1, ArrowRight: naaIndeks(g) + 1, Home: 0, End: n - 1 }[e.key]
    if (til === undefined) return
    e.preventDefault()
    visBilde(g, til)
  })
  // Sveip: et vannrett drag på minst 40 piksler blar. Loddrett drag ruller siden som vanlig (touch-action: pan-y).
  let sveip = null
  document.addEventListener("pointerdown", (e) => {
    const ramme = e.target.closest(".galleri.flere .gramme")
    if (!ramme) return
    sveip = { ramme, x: e.clientX, y: e.clientY }
  })
  document.addEventListener("pointerup", (e) => {
    if (!sveip) return
    const { ramme, x, y } = sveip
    sveip = null
    const dx = e.clientX - x
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(e.clientY - y)) return
    const g = ramme.closest(".galleri")
    sveipetTid = performance.now()
    visBilde(g, naaIndeks(g) + (dx < 0 ? 1 : -1))
  })
  addEventListener("pointercancel", () => { sveip = null })

  tegn()
  visKapsel()
  synkValg(M.lesAdresse(""), true)
})()

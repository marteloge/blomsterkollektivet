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
  let sokVerdi = ""
  let fokusForArk = null
  const kart = $("#kart")

  // Bytter innholdet bare når det er endret.
  const sett = (el, html) => {
    if (!el || el.innerHTML === html) return false
    el.innerHTML = html
    return true
  }

  // ============ TEGN SIDEN ut fra tilstanden
  const tegn = () => {
    const fokus = document.activeElement?.dataset?.nokkel
    const alle = D.droppene(t.tilstand, t.antall, t.apne)
    const liste = M.treff(alle, t)
    rot.dataset.topp = t.topp
    rot.dataset.hjelp = t.hjelp
    rot.dataset.hoder = t.hoder
    rot.dataset.ki = t.ki
    rot.dataset.kortbilde = t.kortbilde
    rot.dataset.toppfarge = t.toppfarge
    rot.dataset.radfarge = t.radfarge
    rot.dataset.knapp = t.knapp
    rot.dataset.knapptekst = t.knapptekst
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
    if (kart.open) tegnKart()
    // Nedtrekkslisten som var åpen, står åpen, med det som sto i søkefeltet.
    if (apenGruppe) {
      const d = document.querySelector(`#linje details[data-gruppe="${apenGruppe}"]`)
      if (d) d.open = true
      const sok = d?.querySelector(".popsok")
      if (sok && sokVerdi) {
        sok.value = sokVerdi
        filtrer(sok)
      }
    }
    // Fokus står der det sto. Er valget borte (Fjern alle), går det til tallet over listen.
    if (fokus && (document.activeElement === document.body || !document.activeElement)) {
      const flate = kart.open ? kart : rot.classList.contains("arkapent") ? $("#ark") : document
      const igjen = flate.querySelector(`[data-nokkel="${CSS.escape(fokus)}"]`)
      if (igjen) igjen.focus({ preventScroll: true })
      else if (flate === document) {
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
    if (!a || !a.closest("#linje, #innhold, #ark, #kart") || e.metaKey || e.ctrlKey || e.shiftKey) return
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
      sokVerdi = ""
    }
  }, true)

  // Søket i lange lister (sted og blomst) skjuler radene som ikke passer.
  const filtrer = (felt) => {
    const d = felt.closest("details")
    const q = felt.value.trim().toLowerCase()
    let n = 0
    for (const r of d.querySelectorAll(".listevalg")) {
      r.hidden = Boolean(q) && !r.dataset.sok.includes(q)
      if (!r.hidden) n++
    }
    d.querySelector(".poptom").hidden = n > 0
  }
  document.addEventListener("input", (e) => {
    if (!e.target.matches?.(".popsok")) return
    sokVerdi = e.target.value
    filtrer(e.target)
  })

  // Tastaturet i listene: pil ned på knappen åpner og går til søket eller første rad. Piltastene flytter, Home og End går
  // til første og siste, mellomrom og Enter velger, Esc lukker og setter fokus på knappen (nedenfor). Fokus ut lukker.
  const rader = (d) => [...d.querySelectorAll(".listevalg:not([hidden])")]
  document.addEventListener("keydown", (e) => {
    const d = e.target.closest?.("#linje details.nedtrekk")
    if (!d) return
    const sok = d.querySelector(".popsok")
    const liste = rader(d)
    if (e.target.matches("summary")) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
      e.preventDefault()
      d.open = true
      const mal = e.key === "ArrowUp" ? liste.at(-1) : sok ?? liste[0]
      mal?.focus()
      return
    }
    if (!d.open) return
    const i = liste.indexOf(e.target)
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      if (e.target === sok) {
        if (e.key === "ArrowDown") liste[0]?.focus()
        return
      }
      const ny = e.key === "ArrowDown" ? i + 1 : i - 1
      if (ny < 0) (sok ?? liste.at(-1))?.focus()
      else liste[ny % liste.length]?.focus()
    } else if ((e.key === "Home" || e.key === "End") && i >= 0) {
      e.preventDefault()
      ;(e.key === "Home" ? liste[0] : liste.at(-1))?.focus()
    } else if (e.key === " " && i >= 0) {
      e.preventDefault()
      e.target.click()
    }
  })
  document.addEventListener("focusout", (e) => {
    const d = e.target.closest?.("#linje details[open]")
    if (d && e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false
  })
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
    if (e.key !== "Escape" || kart.open) return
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

  // ============ KARTET: en dialog over siden (showModal: resten av siden er utilgjengelig så lenge den er åpen).
  // MapLibre og flisene fra OpenFreeMap, med fargene fra bondekartet i butikken (apps/storefront/src/modules/bk/bondekart/).
  // Biblioteket lastes først når kartet åpnes. Listen over stedene gjør alt kartet gjør, også uten kart.
  const KARTSTIL = "https://tiles.openfreemap.org/styles/positron"
  const NAL = "#5E1A2B"
  const RING = "#F3A9BC"
  let kartAktiv = null
  let kartApner = null
  let kartet = null
  let kartKlar = false
  const kartData = () => {
    const alle = D.droppene(t.tilstand, t.antall, t.apne)
    return { alle, steder: M.kartSteder(alle, t), liste: M.treff(alle, t) }
  }
  const punkter = (steder) => ({
    type: "FeatureCollection",
    features: steder.map((s) => ({
      type: "Feature",
      properties: { id: s.id, navn: s.navn, antall: s.dropp.length, valgt: s.valgt, aktiv: s.id === kartAktiv },
      geometry: { type: "Point", coordinates: [s.lon, s.lat] },
    })),
  })
  const tegnKart = () => {
    const { alle, steder, liste } = kartData()
    sett($("#kartliste"), M.kartListe(alle, t, kartAktiv))
    $("#kart-tall").textContent = `${steder.length} steder. Velg et sted for å se droppene der.`
    sett($("#kartfot"), `${t.sted.length ? `<a class="fjern" href="${M.adresse({ ...t, sted: [] })}" data-nokkel="kartfjern">Fjern stedene</a>` : ""}<button type="button" class="knapp" data-nokkel="kartvis">Vis ${M.flertall(liste.length, "dropp", "dropp")}</button>`)
    if (kartKlar) kartet.getSource("steder").setData(punkter(steder))
  }
  // Fargene fra varmBunn() i bondekartet, og stedsnavnene på norsk der OpenStreetMap har dem.
  const varmBunn = (k) => {
    for (const [lag, egenskap, farge] of [["background", "background-color", "#F7EFE8"], ["park", "fill-color", "#ECEADF"], ["landcover_wood", "fill-color", "#E7E6DA"], ["landuse_residential", "fill-color", "#F1E7DE"], ["water", "fill-color", "#CBD6DA"]]) {
      if (k.getLayer(lag)) k.setPaintProperty(lag, egenskap, farge)
    }
    for (const lag of k.getStyle().layers) {
      if (lag.type === "symbol" && JSON.stringify(lag.layout?.["text-field"] ?? "").includes("name")) k.setLayoutProperty(lag.id, "text-field", ["coalesce", ["get", "name:no"], ["get", "name"]])
    }
  }
  const visSted = (id) => {
    kartAktiv = kartAktiv === id ? null : id
    tegnKart()
    const s = kartData().steder.find((x) => x.id === id)
    if (kartKlar && s && kartAktiv) kartet.easeTo({ center: [s.lon, s.lat], zoom: Math.max(kartet.getZoom(), 8), duration: roligBevegelse() ? 0 : 500 })
  }
  const lastKart = async () => {
    if (kartet) {
      kartet.resize()
      return
    }
    try {
      const ml = await import(new URL("assets/maplibre/maplibre-gl.mjs", location.href).href)
      ml.setWorkerUrl(new URL("assets/maplibre/maplibre-gl-worker.mjs", location.href).href)
      const steder = kartData().steder
      const lon = steder.map((s) => s.lon)
      const lat = steder.map((s) => s.lat)
      kartet = new ml.Map({
        container: "kartflate",
        style: KARTSTIL,
        bounds: [[Math.min(...lon), Math.min(...lat)], [Math.max(...lon), Math.max(...lat)]],
        fitBoundsOptions: { padding: 60, maxZoom: 8 },
        attributionControl: false,
        dragRotate: false,
        touchPitch: false,
      })
      kartet.touchZoomRotate.disableRotation()
      kartet.addControl(new ml.NavigationControl({ showCompass: false }), "top-right")
      kartet.addControl(new ml.AttributionControl({ compact: true }))
      kartet.on("load", () => {
        varmBunn(kartet)
        // Steder som ligger tett (Stavanger og Klepp, Oslo, Hamar og Tønsberg), slås sammen til én klynge, som på
        // bondekartet. Et trykk på klyngen zoomer inn til stedene.
        kartet.addSource("steder", { type: "geojson", data: punkter(kartData().steder), cluster: true, clusterRadius: 42, clusterMaxZoom: 7, clusterProperties: { valgt: ["max", ["case", ["get", "valgt"], 1, 0]] } })
        const enkelt = ["!", ["has", "point_count"]]
        const klynge = ["has", "point_count"]
        kartet.addLayer({ id: "valgtring", type: "circle", source: "steder", filter: ["any", ["all", enkelt, ["get", "valgt"]], ["all", klynge, ["==", ["get", "valgt"], 1]]], paint: { "circle-radius": ["case", klynge, 30, 23], "circle-color": RING, "circle-opacity": 0.6 } })
        // Klyngen viser hvor mange steder den har, ikke droppene: et dropp med bønder på to steder ville ellers telles to ganger.
        kartet.addLayer({ id: "klynger", type: "circle", source: "steder", filter: klynge, paint: { "circle-radius": 21, "circle-color": "#FFFFFF", "circle-stroke-width": 3, "circle-stroke-color": NAL } })
        kartet.addLayer({ id: "klyngetall", type: "symbol", source: "steder", filter: klynge, layout: { "text-field": ["to-string", ["get", "point_count"]], "text-font": ["Noto Sans Bold"], "text-size": 15, "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": NAL } })
        kartet.addLayer({ id: "klyngenavn", type: "symbol", source: "steder", filter: klynge, layout: { "text-field": "steder", "text-font": ["Noto Sans Bold"], "text-size": 12, "text-offset": [0, 2], "text-anchor": "top" }, paint: { "text-color": "#2A1A1F", "text-halo-color": "#FFFFFF", "text-halo-width": 1.6 } })
        kartet.addLayer({ id: "punkter", type: "circle", source: "steder", filter: enkelt, paint: {
          "circle-radius": ["case", ["==", ["get", "antall"], 0], 8, ["step", ["get", "antall"], 14, 3, 17, 6, 20]],
          "circle-color": ["case", ["==", ["get", "antall"], 0], "#BCAFA6", NAL],
          "circle-stroke-width": ["case", ["get", "aktiv"], 4, 3],
          "circle-stroke-color": ["case", ["get", "aktiv"], RING, "rgba(255, 237, 224, 0.95)"],
        } })
        kartet.addLayer({ id: "tall", type: "symbol", source: "steder", filter: ["all", enkelt, [">", ["get", "antall"], 0]], layout: { "text-field": ["to-string", ["get", "antall"]], "text-font": ["Noto Sans Bold"], "text-size": 14, "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": "#FFEDE0" } })
        kartet.addLayer({ id: "navn", type: "symbol", source: "steder", filter: enkelt, layout: { "text-field": ["get", "navn"], "text-font": ["Noto Sans Bold"], "text-size": 13, "text-offset": [0, 1.5], "text-anchor": "top" }, paint: { "text-color": "#2A1A1F", "text-halo-color": "#FFFFFF", "text-halo-width": 1.6 } })
        kartet.on("click", "klynger", async (e) => {
          const f = e.features[0]
          const zoom = await kartet.getSource("steder").getClusterExpansionZoom(f.properties.cluster_id)
          kartet.easeTo({ center: f.geometry.coordinates, zoom, duration: roligBevegelse() ? 0 : 500 })
        })
        kartet.on("click", "punkter", (e) => {
          const id = e.features[0].properties.id
          visSted(id)
          $(`#kartliste [data-sted="${id}"]`)?.scrollIntoView({ block: "nearest", behavior: roligBevegelse() ? "auto" : "smooth" })
        })
        for (const lag of ["punkter", "klynger"]) {
          kartet.on("mouseenter", lag, () => (kartet.getCanvas().style.cursor = "pointer"))
          kartet.on("mouseleave", lag, () => (kartet.getCanvas().style.cursor = ""))
        }
        kartKlar = true
        tegnKart()
      })
    } catch {
      $("#kartflate").innerHTML = "<p class=\"kartfeil\">Kartet kunne ikke lastes. Listen gjør det samme: velg et sted for å se droppene der.</p>"
    }
  }
  const apneKart = (nokkel) => {
    kartApner = nokkel
    kartAktiv = t.sted[0] ?? null
    tegnKart()
    kart.showModal()
    kart.querySelector(".lukk").focus()
    lastKart()
  }
  // Fokus tilbake til knappen som åpnet kartet. Lukket «Vis n dropp» arket også, går fokus til filterknappen nederst.
  kart.addEventListener("close", () => {
    const iArk = kartApner === "kart-ark"
    const fra = iArk && !rot.classList.contains("arkapent") ? $("#mobillinje .filterknapp") : (iArk ? $("#ark") : $("#linje")).querySelector(`[data-nokkel="${kartApner}"]`)
    fra?.focus({ preventScroll: true })
  })
  document.addEventListener("click", (e) => {
    const knapp = e.target.closest?.("[data-nokkel='kart'], [data-nokkel='kart-ark']")
    if (knapp) apneKart(knapp.dataset.nokkel)
  })
  kart.addEventListener("click", (e) => {
    if (e.target === kart || e.target.closest(".lukk")) kart.close()
    else if (e.target.closest("[data-nokkel='kartvis']")) {
      kart.close()
      if (kartApner === "kart-ark") lukkArk()
    } else {
      const sted = e.target.closest(".stedknapp")
      if (sted) visSted(sted.closest("[data-sted]").dataset.sted)
    }
  })
  // Fokus blir i dialogen mens den er åpen.
  kart.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return
    const kan = [...kart.querySelectorAll("a[href], button, [tabindex]:not([tabindex='-1'])")].filter((el) => el.offsetParent || el.getClientRects().length)
    if (e.shiftKey && document.activeElement === kan[0]) {
      e.preventDefault()
      kan.at(-1).focus()
    } else if (!e.shiftKey && document.activeElement === kan.at(-1)) {
      e.preventDefault()
      kan[0].focus()
    }
  })

  // ============ DEN FLYTENDE KNAPPEN forsvinner når pluggdelen er i bildet, og viker når den ville dekket knappen i et kort.
  const plugg = document.getElementById("plugg")
  new IntersectionObserver(([e]) => rot.classList.toggle("plugg-synlig", e.isIntersecting)).observe(plugg)
  const flytende = $(".flytende")
  let flytVenter = false
  const sjekkFlytende = () => {
    flytVenter = false
    if (t.hjelp !== "flytende" || smal.matches) return
    flytende.classList.remove("viker")
    const r = flytende.getBoundingClientRect()
    const dekker = [...document.querySelectorAll("#innhold .kortlenke")].some((k) => {
      const b = k.getBoundingClientRect()
      return b.right > r.left - 10 && b.left < r.right + 10 && b.bottom > r.top - 10 && b.top < r.bottom + 10
    })
    flytende.classList.toggle("viker", dekker)
  }
  const flytSnart = () => {
    if (!flytVenter) {
      flytVenter = true
      requestAnimationFrame(sjekkFlytende)
    }
  }
  addEventListener("scroll", flytSnart, { passive: true })
  addEventListener("resize", flytSnart)
  addEventListener("popstate", flytSnart)
  document.addEventListener("click", flytSnart)

  tegn()
  sjekkFlytende()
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

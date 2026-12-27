// RUNDE 16: filtrene, søket og markeringen for skissene av plantebiblioteket.
// Rene funksjoner som gir HTML som tekst. lag-bibliotek.js bruker dem til å skrive sidene (så innholdet står der uten
// JavaScript), og bibliotek.js bruker de samme i nettleseren når man søker, filtrerer og velger en sort.

(() => {
  const { BONDER, DROPP, SERIER, SLEKT, FARGER, FARGE, MANEDER } = globalThis.BIB

  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c])
  const stor = (t) => t.charAt(0).toUpperCase() + t.slice(1)
  const kort = (m) => MANEDER[m - 1].slice(0, 3)
  const cm = ([a, b]) => (a === b ? `${a} cm` : `${a}–${b} cm`)
  const sorter = (n) => `${n} ${n === 1 ? "sort" : "sorter"}`
  const OPP = "<span class=\"opp\" title=\"Oppdiktet i skissen\">◇</span>"

  // ============ FILTRENE
  // kilde: idag (dataene finnes og er fylt ut), tomt (feltet finnes, men er tomt for alle 13), nytt (feltet finnes ikke).
  // Innen en gruppe gir to valg sorter som har ett av dem, unntatt «Blomsten er», der sorten må ha alle.
  // bryter: ett valg som slås av og på.
  const GRUPPER = [
    {
      id: "farge", tittel: "Farge", kilde: "idag", verdier: FARGER.map(([id]) => id),
      navn: (v) => FARGE[v].navn, test: (s, v) => s.grupper.includes(v),
    },
    {
      id: "bestill", tittel: "Kan bestilles nå", kilde: "idag", bryter: true, verdier: ["1"],
      navn: () => "Kan bestilles nå", test: (s) => s.bestilles,
    },
    {
      id: "bonde", tittel: "Dyrkes av", kilde: "idag", verdier: Object.keys(BONDER),
      navn: (v) => BONDER[v].merke, test: (s, v) => s.bonder.some((b) => b.bonde === v),
    },
    {
      id: "serie", tittel: "Serie", kilde: "idag", verdier: Object.keys(SERIER),
      navn: (v) => SERIER[v].navn, test: (s, v) => s.serie === v,
    },
    {
      id: "blomst", tittel: "Blomsten", kilde: "idag", verdier: ["liten", "middels", "stor"],
      navn: (v) => ({ liten: "Under 5 cm", middels: "5–7 cm", stor: "8 cm eller mer" })[v],
      test: (s, v) => (v === "stor" ? s.cm[1] >= 8 : v === "middels" ? s.cm[1] >= 5 && s.cm[1] < 8 : s.cm[1] < 5),
    },
    {
      id: "egenskap", tittel: "Blomsten er", kilde: "idag", alle: true, verdier: ["fylt", "pollenfri", "tofarget"],
      navn: stor, test: (s, v) => s.egenskaper.includes(v),
    },
    {
      id: "levetid", tittel: "Levetid", kilde: "idag", verdier: ["ettarig", "toarig", "flerarig"],
      navn: (v) => ({ ettarig: "Ettårig", toarig: "Toårig", flerarig: "Flerårig" })[v], test: (s, v) => v === "ettarig",
    },
    {
      id: "hoyde", tittel: "Høyde", kilde: "tomt", verdier: ["lav", "middels", "hoy"],
      navn: (v) => ({ lav: "Under 40 cm", middels: "40–80 cm", hoy: "Over 80 cm" })[v],
      test: (s, v) => (v === "lav" ? s.hoyde[1] < 40 : v === "middels" ? s.hoyde[1] >= 40 && s.hoyde[1] <= 80 : s.hoyde[1] > 80),
    },
    {
      id: "blomstrer", tittel: "Blomstrer i", kilde: "tomt", verdier: ["5", "6", "7", "8", "9", "10"],
      navn: (v) => stor(kort(+v)), lang: (v) => MANEDER[+v - 1],
      test: (s, v) => s.blomstring[0] <= +v && +v <= s.blomstring[1],
    },
    {
      id: "lys", tittel: "Lys", kilde: "tomt", verdier: ["sol", "halvskygge", "skygge"],
      navn: stor, test: (s, v) => s.lys.includes(v),
    },
    {
      id: "bie", tittel: "For bier", kilde: "tomt", bryter: true, verdier: ["1"],
      navn: () => "Bievennlig", test: (s) => s.bie,
    },
    {
      id: "duft", tittel: "Duft", kilde: "tomt", bryter: true, verdier: ["1"],
      navn: () => "Dufter", test: (s) => s.duft,
    },
    {
      id: "vaseliv", tittel: "Vaseliv", kilde: "nytt", verdier: ["7", "10"],
      navn: (v) => ({ 7: "Minst en uke", 10: "Minst ti dager" })[v], test: (s, v) => s.vaseliv[0] >= +v,
    },
  ]
  const GRUPPE = Object.fromEntries(GRUPPER.map((g) => [g.id, g]))

  // ============ TILSTANDEN står i adressen: ?q=&farge=rosa,hvit&bestill=1&sort=banana-scoop&antall=60
  // Ukjente parametre (ren, rolig) følger med videre.
  const BEHOLD = ["ren", "rolig"]
  const lesAdresse = (sok) => {
    const p = new URLSearchParams(sok)
    const valg = {}
    for (const g of GRUPPER) {
      const v = (p.get(g.id) || "").split(",").filter((x) => g.verdier.includes(x))
      if (v.length) {
        valg[g.id] = g.bryter ? ["1"] : [...new Set(v)]
      }
    }
    const antall = [13, 60, 300].includes(+p.get("antall")) ? +p.get("antall") : 13
    return {
      q: (p.get("q") || "").trim().slice(0, 60),
      valg,
      sort: p.get("sort") || null,
      antall,
      filtre: p.get("filtre") === "idag" ? "idag" : "alle",
      vis: Math.max(1, +p.get("vis") || 1),
      rekkefolge: ["navn", "farge", "bestill"].includes(p.get("rekkefolge")) ? p.get("rekkefolge") : "farge",
      ekstra: Object.fromEntries(BEHOLD.filter((n) => p.has(n)).map((n) => [n, p.get(n)])),
    }
  }

  const adresse = (t, endre = {}) => {
    const n = { ...t, ...endre, valg: endre.valg ?? t.valg }
    const p = new URLSearchParams()
    if (n.q) p.set("q", n.q)
    for (const g of GRUPPER) {
      if (n.valg[g.id]?.length) p.set(g.id, n.valg[g.id].join(","))
    }
    if (n.sort) p.set("sort", n.sort)
    if (n.antall !== 13) p.set("antall", n.antall)
    if (n.filtre === "idag") p.set("filtre", "idag")
    if (n.vis > 1) p.set("vis", n.vis)
    if (n.rekkefolge !== "farge") p.set("rekkefolge", n.rekkefolge)
    for (const [k, v] of Object.entries(n.ekstra || {})) p.set(k, v)
    const s = p.toString().replace(/%2C/g, ",")
    return s ? `?${s}` : "?"
  }

  // Slår én verdi av eller på. Et nytt filter gir nye treff, så sorten som var valgt lukkes og man starter øverst.
  const medVerdi = (t, gid, v) => {
    const g = GRUPPE[gid]
    const har = t.valg[gid] || []
    const ny = har.includes(v) ? har.filter((x) => x !== v) : g.bryter ? [v] : [...har, v]
    const valg = { ...t.valg }
    if (ny.length) valg[gid] = ny
    else delete valg[gid]
    return { ...t, valg, sort: null, vis: 1 }
  }
  const utenGruppe = (t, gid) => {
    const valg = { ...t.valg }
    delete valg[gid]
    return { ...t, valg, sort: null, vis: 1 }
  }
  const nullstilt = (t) => ({ ...t, q: "", valg: {}, sort: null, vis: 1 })
  const harValg = (t) => Boolean(t.q || Object.keys(t.valg).length)

  // Med «Filtre: i dag» vises bare filtrene som kan bygges med dagens data.
  const grupperFor = (t) => GRUPPER.filter((g) => t.filtre === "alle" || g.kilde === "idag")

  // ============ SØK: hvert ord må være begynnelsen på et ord i navnet, serien, fargen, arten, egenskapene eller bøndene.
  const tekster = new WeakMap()
  const tekstFor = (s) => {
    if (!tekster.has(s)) {
      tekster.set(s, [
        s.fullt, SERIER[s.serie].navn, s.farge, ...s.grupper.map((g) => FARGE[g].navn), SLEKT.navn, SLEKT.art.navn,
        SLEKT.art.latinsk, ...SLEKT.art.andre, ...s.egenskaper, ...s.bonder.map((b) => BONDER[b.bonde].merke),
        "ettårig snittblomst", s.bestilles ? "bestilles" : "",
      ].join(" ").toLowerCase().split(/[\s·,]+/).filter(Boolean))
    }
    return tekster.get(s)
  }
  const sokPasser = (s, q) => !q || q.toLowerCase().split(/\s+/).filter(Boolean).every((o) => tekstFor(s).some((w) => w.startsWith(o)))

  const passer = (s, g, valgte) => (g.alle ? valgte.every((v) => g.test(s, v)) : valgte.some((v) => g.test(s, v)))
  const treff = (alle, t, unntak = null) =>
    alle.filter((s) => sokPasser(s, t.q) && grupperFor(t).every((g) => g.id === unntak || !t.valg[g.id]?.length || passer(s, g, t.valg[g.id])))

  // Hvor mange sorter man får med denne verdien, gitt alt annet som er valgt. finnes: verdiene som finnes i biblioteket
  // i det hele tatt. Bare de vises. En verdi som finnes, men gir null treff med det som er valgt, vises grå.
  const telling = (alle, t) => {
    const ut = { finnes: {} }
    for (const g of grupperFor(t)) {
      const grunn = treff(alle, t, g.id)
      const valgte = t.valg[g.id] || []
      ut[g.id] = Object.fromEntries(g.verdier.map((v) => [v, g.alle ? grunn.filter((s) => passer(s, g, [...new Set([...valgte, v])])).length : grunn.filter((s) => g.test(s, v)).length]))
      ut.finnes[g.id] = g.verdier.filter((v) => valgte.includes(v) || alle.some((s) => g.test(s, v)))
    }
    return ut
  }
  // En gruppe der hele biblioteket bare har én verdi (alle er ettårige), vises ikke. Ellers står gruppene fast mens man
  // velger, og verdiene som gir null treff blir grå. Da hopper ikke filtrene rundt. (I butikken i dag forsvinner de.)
  const synligeGrupper = (t, tall) =>
    grupperFor(t).filter((g) => {
      if (t.valg[g.id]?.length) return true
      const finnes = tall.finnes[g.id].length
      return g.bryter ? finnes > 0 : finnes > 1
    })

  const fargerekke = (s) => FARGER.findIndex(([id]) => id === s.grupper[0])
  const ordne = (liste, rekkefolge) => {
    const l = [...liste]
    if (rekkefolge === "navn") return l.sort((a, b) => a.fullt.localeCompare(b.fullt, "nb"))
    if (rekkefolge === "bestill") return l.sort((a, b) => b.bestilles - a.bestilles || a.fullt.localeCompare(b.fullt, "nb"))
    // Etter farge, og kopiene (60 og 300) etter hverandre i runder, så like hoder ikke står side om side.
    return l.sort((a, b) => (a.nr || 1) - (b.nr || 1) || fargerekke(a) - fargerekke(b) || (a.grupper[1] ? 1 : 0) - (b.grupper[1] ? 1 : 0) || a.fullt.localeCompare(b.fullt, "nb"))
  }

  // ============ SMÅBITER
  const prikk = (grupper, ekstra = "") => {
    const [a, b] = grupper
    return `<i class="prikk${ekstra}" style="--f:${FARGE[a].hex};--f2:${FARGE[b || a].hex}" aria-hidden="true"></i>`
  }
  const sortlenke = (r, s) => `bibliotek-${r}-sort.html?sort=${s.handle}`
  const tegning = (navn = "skabiosa") => `<i class="tegning t-${navn}" aria-hidden="true"></i>`
  const ansikt = (bonde) =>
    bonde.bilde
      ? `<span class="ansikt"><img src="${bonde.bilde}" alt="" style="--fokus:${bonde.fokus};--zoom:${bonde.zoom}"></span>`
      : `<span class="ansikt tegnet"><i></i></span>`

  // Fakta om sorten som merker. ◇ er oppdiktet: feltene er tomme i dag eller finnes ikke.
  const merker = (s, t, { mange = true } = {}) => {
    const opp = t.filtre === "alle"
    const l = [
      `<li>${prikk(s.grupper)}${esc(stor(s.farge))}</li>`,
      `<li>${cm(s.cm)} blomst</li>`,
      `<li>Ettårig</li>`,
      mange && `<li>Snittblomst</li>`,
      ...s.egenskaper.map((e) => `<li>${stor(e)}</li>`),
      opp && `<li class="m-opp">${cm(s.hoyde)} høy ${OPP}</li>`,
      opp && `<li class="m-opp">Blomstrer ${kort(s.blomstring[0])}–${kort(s.blomstring[1])} ${OPP}</li>`,
      opp && mange && `<li class="m-opp">Sol ${OPP}</li>`,
      opp && s.bie && `<li class="m-opp">Bievennlig ${OPP}</li>`,
      opp && s.duft && `<li class="m-opp">Dufter ${OPP}</li>`,
      opp && mange && `<li class="m-opp">${s.vaseliv[0]}–${s.vaseliv[1]} dager i vase ${OPP}</li>`,
    ].filter(Boolean)
    return `<ul class="merker">${l.join("")}</ul>`
  }

  const dyrkere = (s) => {
    if (!s.bonder.length) {
      return `<div class="ingenbonde">${tegning("anemone")}<p><b>Ingen bonde dyrker den ennå.</b> Følg sorten, så får du e-post når den kan bestilles.</p></div>`
    }
    const rader = s.bonder.map((b) => {
      const bonde = BONDER[b.bonde]
      const d = b.dropp && DROPP[b.dropp]
      return `<li><a class="dyrker" href="#"><span class="ansiktramme">${ansikt(bonde)}</span><span><b>${esc(bonde.merke)}</b><span>${d ? `Bestill innen ${d.frist}. Sendes i ${d.sendes}.` : "Dyrker den, men har ikke åpnet et dropp."}</span></span></a></li>`
    })
    return `<p class="smalltittel">${s.bestilles ? "Kan bestilles nå" : "Dyrkes av"}</p><ul class="dyrkere">${rader.join("")}</ul>`
  }

  const folg = (s, stor = false) => `<button type="button" class="folg${stor ? " stor" : ""}" aria-pressed="false" data-folg="${esc(s.fullt)}"><i aria-hidden="true"></i><span>Følg</span></button>`

  const bilde = (s, klasse, { stilk = false, lat = true } = {}) => {
    const src = stilk ? s.stilker : s.bilde
    return src
      ? `<img class="${klasse}" src="${src}" alt="" ${stilk ? "width=\"711\" height=\"760\"" : "width=\"380\" height=\"380\""}${lat ? " loading=\"lazy\"" : ""}>`
      : `<span class="${klasse} utenbilde">${tegning()}<small>Bilde kommer</small></span>`
  }

  // ============ FILTERVALG. Utenfor arket er valgene lenker til den nye adressen, så de kan deles og virker uten skript.
  // I arket på mobil er de knapper, for der velger man først og viser treffene etterpå.
  const valg = (t, g, v, n, { som = "lenke", klasse = "valg", innhold } = {}) => {
    const på = (t.valg[g.id] || []).includes(v)
    const nokkel = `${g.id}:${v}`
    const tekst = innhold ?? `${g.id === "farge" ? prikk([v]) : ""}<span class="vnavn">${esc(g.navn(v))}</span>`
    const tallet = `<small>${n}<span class="skjult"> ${n === 1 ? "sort" : "sorter"}</span></small>`
    if (!på && n === 0) {
      return `<span class="${klasse} av" aria-disabled="true" data-nokkel="${nokkel}">${tekst}${tallet}</span>`
    }
    if (som === "knapp") {
      return `<button type="button" class="${klasse}" aria-pressed="${på}" data-utkast="${nokkel}" data-nokkel="ark-${nokkel}">${tekst}${tallet}</button>`
    }
    return `<a class="${klasse}" href="${esc(adresse(medVerdi(t, g.id, v)))}"${på ? " aria-current=\"true\"" : ""} data-nokkel="${nokkel}">${tekst}${tallet}</a>`
  }

  const merkeKilde = (g) => (g.kilde === "idag" ? "" : ` ${OPP}<span class="kilde">${g.kilde === "tomt" ? "tomt i dag" : "nytt felt"}</span>`)

  // En gruppe med tittel og valg. Brukes i arket, i «Flere filtre» og i spalten.
  const gruppe = (t, g, tall, opts = {}) => {
    const id = `${opts.pre || "g"}-${g.id}`
    const verdier = tall.finnes[g.id]
    return `<div class="gruppe g-${g.id}" role="group" aria-labelledby="${id}"><p class="gtittel" id="${id}">${g.tittel}${merkeKilde(g)}</p><div class="gvalg">${verdier.map((v) => valg(t, g, v, tall[g.id][v], { som: opts.som })).join("")}</div></div>`
  }

  // Gruppene som bare er én bryter («Kan bestilles nå», «Bievennlig», «Dufter»), står sammen på én rad under «Vis bare».
  const brytere = (t, liste, tall, opts, nokkel) => {
    if (!liste.length) return ""
    const id = `${opts.pre || "g"}-${nokkel}`
    return `<div class="gruppe g-${nokkel}" role="group" aria-labelledby="${id}"><p class="gtittel" id="${id}">Vis bare</p><div class="gvalg">${liste.map((g) => valg(t, g, "1", tall[g.id]["1"], { som: opts.som })).join("")}</div></div>`
  }
  const alleGrupper = (t, tall, opts = {}) => {
    const synlige = synligeGrupper(t, tall).filter((g) => !(opts.uten || []).includes(g.id))
    const idag = synlige.filter((g) => g.kilde === "idag")
    const nye = synlige.filter((g) => g.kilde !== "idag")
    const del = (liste, nokkel) => {
      const b = liste.filter((g) => g.bryter)
      const andre = liste.filter((g) => !g.bryter).map((g) => gruppe(t, g, tall, opts))
      andre.splice(liste[0]?.id === "farge" ? 1 : 0, 0, brytere(t, b, tall, opts, nokkel))
      return andre.join("")
    }
    return `<div class="grupper">${del(idag, "bryter")}</div>${nye.length ? `<div class="grupper nye"><p class="nyetittel">Når feltene er fylt ut ${OPP}</p>${del(nye, "bryter-ny")}</div>` : ""}`
  }

  // Valgene som synes og kan fjernes ett og ett, og alle på en gang.
  const valgte = (t) => {
    if (!harValg(t)) return ""
    const chips = []
    if (t.q) chips.push(`<a class="valgt" href="${esc(adresse({ ...t, q: "", sort: null, vis: 1 }))}" data-nokkel="fjern-q" aria-label="Fjern søket ${esc(t.q)}">«${esc(t.q)}»<i aria-hidden="true"></i></a>`)
    for (const g of grupperFor(t)) {
      for (const v of t.valg[g.id] || []) {
        chips.push(`<a class="valgt" href="${esc(adresse(medVerdi(t, g.id, v)))}" data-nokkel="fjern-${g.id}:${v}" aria-label="Fjern ${esc(g.navn(v))}">${g.id === "farge" ? prikk([v]) : ""}${esc(g.navn(v))}<i aria-hidden="true"></i></a>`)
      }
    }
    return `<div class="valgte"><span class="skjult">Valgt:</span>${chips.join("")}<a class="fjernalle" href="${esc(adresse(nullstilt(t)))}" data-nokkel="fjernalle">Fjern alle</a></div>`
  }

  const antallTekst = (n, total) => (n === total ? sorter(total) : `${n} av ${sorter(total)}`)

  // Tomt resultat: tegningen, én linje, og hva hvert valg gir om det tas bort.
  const tomt = (alle, t) => {
    const forslag = []
    if (t.q) forslag.push([`Uten «${esc(t.q)}»`, adresse({ ...t, q: "", sort: null }), treff(alle, { ...t, q: "" }).length])
    for (const g of grupperFor(t)) {
      for (const v of t.valg[g.id] || []) {
        const ny = medVerdi(t, g.id, v)
        forslag.push([`Uten ${esc(g.navn(v).toLowerCase())}`, adresse(ny), treff(alle, ny).length])
      }
    }
    return `<div class="tomt">${tegning("kosmos")}<div><p class="tomttittel">Ingen sorter passer.</p><p>Ta bort ett av valgene:</p><ul>${forslag
      .filter((f) => f[2] > 0)
      .map(([navn, href, n]) => `<li><a class="valg" href="${esc(href)}">${navn}<small>${n}</small></a></li>`)
      .join("")}</ul><p><a class="lenke" href="${esc(adresse(nullstilt(t)))}">Fjern alle valg</a></p></div></div>`
  }

  const sok = (t, plass = "Søk: navn, farge eller bonde") => `<form class="sok" role="search" action="" method="get">
  <label class="skjult" for="q">Søk i plantebiblioteket</label>
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
  <input id="q" name="q" type="search" value="${esc(t.q)}" placeholder="${plass}" autocomplete="off" spellcheck="false" enterkeyhint="search">
  <button type="submit" class="skjult">Søk</button>
</form>`

  // Arket med alle filtrene på mobil. Valgene der er et utkast til man trykker «Vis …».
  const arkInnhold = (alle, t) => {
    const tall = telling(alle, t)
    const n = treff(alle, t).length
    return `<div class="ark-rull">${alleGrupper(t, tall, { som: "knapp", pre: "a" })}</div>
<div class="ark-fot"><button type="button" class="lenke" data-arkfjern${harValg(t) ? "" : " disabled"}>Fjern alle</button><button type="button" class="knapp" data-arkvis${n ? "" : " disabled"}>${n ? `Vis ${sorter(n)}` : "Ingen sorter passer"}</button></div>`
  }

  const antallValgt = (t) => Object.values(t.valg).reduce((a, v) => a + v.length, 0)
  const filterknapp = (t, tekst = "Filtre") => {
    const n = antallValgt(t)
    return `<button type="button" class="filterknapp" data-apne-ark aria-haspopup="dialog" data-nokkel="arkknapp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>${tekst}${n ? ` <b class="merketall">${n}</b>` : ""}</button>`
  }

  // ============ RETNING 1: FARGEKLYNGEN
  const hode1 = (s, i) => `<li style="--i:${i}"><a class="treff" href="${sortlenke(1, s)}" data-sort="${s.handle}" data-nokkel="sort:${s.handle}">${s.bilde ? `<img src="${s.bilde}" alt="" width="380" height="380"${i > 20 ? " loading=\"lazy\"" : ""}>` : `<span class="utenbilde">${tegning()}<small>Bilde kommer</small></span>`}<b>${esc(s.fullt)}</b>${s.bestilles ? "<span class=\"kan\"><span class=\"skjult\">, kan bestilles nå</span></span>" : ""}${s.bilde ? "" : "<span class=\"skjult\">, uten bilde</span>"}</a></li>`

  const per = (n) => (n <= 13 ? [7, 4] : [9, 4])
  const klynge = (liste, start = 0) => {
    const [bred, smal] = per(liste.length)
    return `<ul class="klynge" style="--per-bred:${bred};--per-smal:${smal}">${liste.map((s, i) => hode1(s, start + i)).join("")}</ul>`
  }

  const treff1 = (alle, t) => {
    const liste = ordne(treff(alle, t), "farge")
    if (!liste.length) return tomt(alle, t)
    // Over 60 sorter samles de etter farge, to rader av hver, med en lenke til resten. En rosa og hvit sort står under
    // begge fargene, så tallet er det samme som på fargevalget.
    if (liste.length > 60 && !(t.valg.farge || []).length) {
      const grupper = FARGER.map(([id]) => [id, liste.filter((s) => s.grupper.includes(id)).sort((a, b) => (a.nr || 1) - (b.nr || 1) || (a.grupper[0] === id ? 0 : 1) - (b.grupper[0] === id ? 0 : 1))]).filter(([, l]) => l.length)
      let i = 0
      return grupper.map(([id, l]) => {
        const vis = l.slice(0, 18)
        const ut = `<section class="fargebolk" aria-labelledby="fb-${id}"><h2 id="fb-${id}">${prikk([id])}${FARGE[id].navn} <small>${l.length}</small></h2>${klynge(vis, i)}${l.length > vis.length ? `<a class="pil mer" href="${esc(adresse(medVerdi(t, "farge", id)))}">Alle ${l.length} ${FARGE[id].navn.toLowerCase()}e</a>` : ""}</section>`
        i += vis.length
        return ut
      }).join("")
    }
    return klynge(liste)
  }

  // Fargene og de mest brukte filtrene står fremme. Resten ligger under «Flere filtre», og på mobil i arket.
  const SNARVEI = [["bestill", "1"], ["blomst", "stor"], ["egenskap", "fylt"], ["bie", "1"]]
  const filtre1 = (alle, t) => {
    const tall = telling(alle, t)
    const farge = GRUPPE.farge
    const farger = tall.finnes.farge
    const snarveier = SNARVEI.filter(([g]) => grupperFor(t).some((x) => x.id === g))
      .map(([g, v]) => valg(t, GRUPPE[g], v, tall[g][v], { klasse: "valg snarvei", innhold: `${g === "bestill" ? "<i class=\"kanlegende\" aria-hidden=\"true\"></i>" : ""}<span class="vnavn">${GRUPPE[g].id === "blomst" ? "Store blomster" : esc(GRUPPE[g].navn(v))}${GRUPPE[g].kilde === "idag" ? "" : ` ${OPP}`}</span>` }))
    const andre = antallValgt(t) - (t.valg.farge || []).length - SNARVEI.filter(([g, v]) => (t.valg[g] || []).includes(v)).length
    return `<div class="fargerad" role="group" aria-label="Farge">${farger.map((v) => valg(t, farge, v, tall.farge[v], { klasse: "fargevalg" })).join("")}</div>
<div class="snarveier" role="group" aria-label="Snarveier">${snarveier.join("")}<button type="button" class="valg flereknapp" aria-expanded="false" aria-controls="flere" data-flere data-nokkel="flere">Flere filtre${andre > 0 ? ` <b class="merketall">${andre}</b>` : ""}</button></div>
${filterknapp(t)}`
  }
  // Fargene står allerede fremme, så de gjentas ikke under «Flere filtre».
  const flere1 = (alle, t) => alleGrupper(t, telling(alle, t), { pre: "f", uten: ["farge"] })

  // Den valgte sorten: i panelet til høyre på stor skjerm, i arket fra bunnen på mobil.
  const detalj = (s, t, r, plass = "") => `<div class="dtopp">${plass}<button type="button" class="rund forrige" data-bla="-1" aria-label="Forrige sort"></button><button type="button" class="rund neste" data-bla="1" aria-label="Neste sort"></button><button type="button" class="rund lukk" data-lukkvalg aria-label="Lukk"></button></div>
<div class="dbilde">${bilde(s, "dstilk", { stilk: true, lat: false })}${s.bilde ? `<img class="dhode" src="${s.bilde}" alt="" width="380" height="380">` : ""}</div>
<div class="dtekst"><p class="serie">${esc(SERIER[s.serie].navn)}</p><h2 id="dnavn" tabindex="-1">${esc(s.fullt)}</h2>${merker(s, t, { mange: false })}${dyrkere(s)}
<div class="handling"><a class="knapp" href="${sortlenke(r, s)}">Se hele sorten</a>${folg(s)}</div></div>`

  // ============ RETNING 2: HYLLENE
  const kort2 = (s, i = 0) => `<li class="kort2"><a href="${sortlenke(2, s)}" data-nokkel="sort:${s.handle}"><span class="kbilde">${bilde(s, "kstilk", { stilk: true, lat: i > 5 })}${s.bilde ? `<img class="khode" src="${s.bilde}" alt="" width="380" height="380" loading="lazy">` : ""}</span>${s.bestilles ? `<span class="kmerke">Kan bestilles</span>` : ""}<span class="ktekst"><b>${esc(s.fullt)}</b><span>${prikk(s.grupper)}${esc(stor(s.farge))}</span></span></a></li>`

  const omslag = (tittel, under, liste, href, nokkel) => `<li class="omslag"><a href="${esc(href)}" data-nokkel="${nokkel}"><span class="obilder">${liste.filter((s) => s.bilde).slice(0, 3).map((s) => `<img src="${s.bilde}" alt="" width="380" height="380" loading="lazy">`).join("")}</span><span class="otekst"><b>${esc(tittel)}</b><span>${under}</span></span></a></li>`

  const hylle = (id, tittel, n, innhold, href, under = "") => `<section class="hylle" aria-labelledby="h-${id}"><div class="hylletopp"><h2 id="h-${id}">${tittel}</h2>${under ? `<p>${under}</p>` : ""}<span class="hylleknapper"><button type="button" class="rund forrige" data-hylle="-1" aria-label="Bla tilbake i ${esc(tittel.replace(/<[^>]+>/g, ""))}"></button><button type="button" class="rund neste" data-hylle="1" aria-label="Bla videre i ${esc(tittel.replace(/<[^>]+>/g, ""))}"></button></span>${href ? `<a class="pil" href="${esc(href)}">Se alle ${n}</a>` : ""}</div><ul class="hylleliste">${innhold}</ul></section>`

  const PER_HYLLE = 12
  const treff2 = (alle, t) => {
    // Uten søk og filter: hyllene. Med: ett rutenett med treffene.
    if (!harValg(t)) {
      const nå = alle.filter((s) => s.bestilles)
      const venter = alle.filter((s) => !s.bonder.length)
      const serier = Object.keys(SERIER).map((id) => [id, alle.filter((s) => s.serie === id)])
      const farger = FARGER.map(([id]) => [id, alle.filter((s) => s.grupper.includes(id))]).filter(([, l]) => l.length)
      return [
        hylle("na", "Kan bestilles nå", nå.length, nå.slice(0, PER_HYLLE).map(kort2).join(""), adresse(medVerdi(t, "bestill", "1"))),
        hylle("serier", "Seriene", serier.length, serier.map(([id, l]) => omslag(SERIER[id].navn, `${sorter(l.length)} · ${esc(SERIER[id].omtale)}`, l, adresse(medVerdi(t, "serie", id)), `serie:${id}`)).join(""), null),
        hylle("farger", "Etter farge", farger.length, farger.map(([id, l]) => omslag(FARGE[id].navn, sorter(l.length), l, adresse(medVerdi(t, "farge", id)), `farge:${id}`)).join(""), null),
        venter.length ? hylle("venter", "Venter på en bonde", venter.length, venter.slice(0, PER_HYLLE).map(kort2).join(""), null, "Følg en sort, så får du e-post når noen dyrker den.") : "",
      ].join("")
    }
    const liste = ordne(treff(alle, t), "farge")
    if (!liste.length) return tomt(alle, t)
    const vis = liste.slice(0, 24 * t.vis)
    return `<ul class="rutenett2">${vis.map(kort2).join("")}</ul>${vis.length < liste.length ? `<p class="mer"><a class="knapp lys" href="${esc(adresse({ ...t, vis: t.vis + 1 }))}" data-nokkel="mer">Vis flere</a> <span>${vis.length} av ${liste.length}</span></p>` : ""}`
  }

  // Knappene over hyllene. Hver gruppe åpner en liten flate under knappen. «Kan bestilles nå» slås rett av og på.
  const FREMME2 = ["farge", "bestill", "serie", "blomst", "egenskap"]
  const filtre2 = (alle, t) => {
    const tall = telling(alle, t)
    const synlige = synligeGrupper(t, tall)
    const fremme = synlige.filter((g) => FREMME2.includes(g.id))
    const resten = synlige.filter((g) => !FREMME2.includes(g.id))
    const knapp = (g) => {
      if (g.bryter) return valg(t, g, "1", tall[g.id]["1"], { klasse: "valg nedtrekk" })
      const n = (t.valg[g.id] || []).length
      return `<div class="pop"><button type="button" class="valg nedtrekk" aria-expanded="false" aria-controls="pop-${g.id}" data-pop="${g.id}" data-nokkel="pop:${g.id}"${n ? " data-har=\"true\"" : ""}>${g.tittel}${g.kilde === "idag" ? "" : ` ${OPP}`}${n ? ` <b class="merketall">${n}</b>` : ""}</button><div class="popflate" id="pop-${g.id}" hidden>${gruppe(t, g, tall, { pre: "p" })}</div></div>`
    }
    const mer = resten.length ? `<div class="pop"><button type="button" class="valg nedtrekk" aria-expanded="false" aria-controls="pop-mer" data-pop="mer" data-nokkel="pop:mer">Mer${resten.some((g) => t.valg[g.id]) ? ` <b class="merketall">${resten.reduce((a, g) => a + (t.valg[g.id] || []).length, 0)}</b>` : ""}</button><div class="popflate bred" id="pop-mer" hidden>${resten.map((g) => gruppe(t, g, tall, { pre: "p" })).join("")}</div></div>` : ""
    return `${filterknapp(t)}<div class="knapperad">${fremme.map(knapp).join("")}${mer}</div>`
  }

  // ============ RETNING 3: FARGEKARTET (rutenett med filterspalte, sorten åpner seg på stedet)
  const flis = (s, i, t) => `<li class="flis" style="--t:${FARGE[s.grupper[0]].hex};--t2:${FARGE[s.grupper[1] || s.grupper[0]].hex}"><a href="${sortlenke(3, s)}" data-sort="${s.handle}" data-nokkel="sort:${s.handle}"><span class="fbilde">${bilde(s, "fhode", { lat: i > 11 })}</span><span class="ftekst"><b>${esc(s.fullt)}</b><span>${esc(stor(s.farge))} · ${cm(s.cm)}</span></span><span class="fmerker">${s.bestilles ? "<span class=\"fkan\">Kan bestilles</span>" : ""}${t.filtre === "alle" && s.bie ? `<span class="fbie" title="Bievennlig (oppdiktet)">Bie ${OPP}</span>` : ""}</span></a></li>`

  const treff3 = (alle, t) => {
    const liste = ordne(treff(alle, t), t.rekkefolge)
    if (!liste.length) return tomt(alle, t)
    const vis = liste.slice(0, 24 * t.vis)
    return `<ul class="fliser">${vis.map((s, i) => flis(s, i, t)).join("")}</ul>${vis.length < liste.length ? `<p class="mer"><a class="knapp lys" href="${esc(adresse({ ...t, vis: t.vis + 1 }))}" data-nokkel="mer">Vis flere</a> <span>${vis.length} av ${liste.length}</span></p>` : ""}`
  }
  const filtre3 = (alle, t) => `<h2 class="skjult">Filtre</h2>${alleGrupper(t, telling(alle, t), { pre: "s" })}`

  // Blomstringskalenderen over fliser: én søyle per måned, høyden er hvor mange som blomstrer. Trykk for å velge måneden.
  const kalender = (alle, t) => {
    if (t.filtre !== "alle") return ""
    const g = GRUPPE.blomstrer
    const grunn = treff(alle, t, "blomstrer")
    const mnd = Array.from({ length: 12 }, (_, i) => i + 1)
    const tall = mnd.map((m) => grunn.filter((s) => s.blomstring[0] <= m && m <= s.blomstring[1]).length)
    const maks = Math.max(1, ...tall)
    return `<div class="kalender" role="group" aria-labelledby="kal-t"><p class="gtittel" id="kal-t">Blomstrer i ${OPP}<span class="kilde">tomt i dag</span></p><div class="mnd">${mnd.map((m, i) => {
      const v = String(m)
      const på = (t.valg.blomstrer || []).includes(v)
      const innhold = `<span class="soyle" style="--h:${tall[i] / maks}"></span><span class="mnavn">${kort(m)}</span>`
      const skjult = `<span class="skjult">${MANEDER[m - 1]}, ${sorter(tall[i])}</span>`
      if (!g.verdier.includes(v) || (!tall[i] && !på)) return `<span class="m av" aria-hidden="true">${innhold}</span>`
      return `<a class="m" href="${esc(adresse(medVerdi(t, "blomstrer", v)))}"${på ? " aria-current=\"true\"" : ""} data-nokkel="kal:${v}">${innhold}${skjult}</a>`
    }).join("")}</div></div>`
  }

  const detalj3 = (s, t) => `<div class="d3"><div class="d3nav"><button type="button" class="rund forrige" data-bla="-1" aria-label="Forrige sort"></button><button type="button" class="rund neste" data-bla="1" aria-label="Neste sort"></button><button type="button" class="rund lukk" data-lukkvalg aria-label="Lukk"></button></div><div class="d3bilde" style="--t:${FARGE[s.grupper[0]].hex}">${bilde(s, "dstilk", { stilk: true, lat: false })}</div><div class="dtekst"><p class="serie">${esc(SERIER[s.serie].navn)}</p><h2 id="dnavn" tabindex="-1">${esc(s.fullt)}</h2>${merker(s, t)}${dyrkere(s)}<div class="handling"><a class="knapp" href="${sortlenke(3, s)}">Se hele sorten</a>${folg(s)}</div></div></div>`

  globalThis.BIBMAL = {
    GRUPPER, GRUPPE, esc, stor, kort, cm, sorter, OPP, lesAdresse, adresse, medVerdi, utenGruppe, nullstilt, harValg, grupperFor,
    treff, telling, synligeGrupper, ordne, prikk, sortlenke, tegning, ansikt, merker, dyrkere, folg, bilde, valg, gruppe,
    alleGrupper, valgte, antallTekst, tomt, sok, arkInnhold, antallValgt, filterknapp,
    hode1, klynge, treff1, filtre1, flere1, detalj, kort2, omslag, hylle, treff2, filtre2, flis, treff3, filtre3, kalender, detalj3,
  }
})()

// RUNDE 18: filtrene, søket og markeringen for skissen av plantebiblioteket (Fargeklyngen med visningene Hoder og Foto).
// Rene funksjoner som gir HTML som tekst. lag-bibliotek.js bruker dem til å skrive sidene (så innholdet står der uten
// JavaScript), og bibliotek.js bruker de samme i nettleseren.

(() => {
  const { BONDER, DROPP, SERIER, ARTER, SLEKT, FARGER, FARGE, MANEDER } = globalThis.BIB

  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c])
  const stor = (t) => t.charAt(0).toUpperCase() + t.slice(1)
  const kort = (m) => MANEDER[m - 1].slice(0, 3)
  const cm = ([a, b]) => (a === b ? `${a} cm` : `${a}–${b} cm`)
  const sorter = (n) => `${n} ${n === 1 ? "sort" : "sorter"}`
  const OPP = "<span class=\"opp\" title=\"Oppdiktet i skissen\">◇</span>"
  const navnMedOpp = (s) => `${esc(s.fullt)}${s.oppdiktet ? ` ${OPP}` : ""}`

  // Livssyklusen og hardførheten står sammen som ett merke: «Halvhardfør ettårig», «Hardfør staude · H4».
  const LEVETID = { ettarig: "Ettårig", toarig: "Toårig", flerarig: "Staude" }
  const HARDFOR = { hardfor: "Hardfør", halvhardfor: "Halvhardfør", varmekjaer: "Varmekjær" }
  const HARDFOR_HINT = { hardfor: "tåler frost", halvhardfor: "ut etter siste frost", varmekjaer: "trenger varm jord" }
  const art = (s) => ARTER[s.art]
  // «KAN BESTILLES NÅ» er en handlepose (Marte 2026-12-28). Butikken har ikke noe ikon for brettet eller kurven, så posen
  // er tegnet i samme strek som de andre ikonene i skissen. Den står likt på flisen, ved hodet i klyngen, foran filteret
  // og over bøndene som kan ta imot bestilling. På flisen står den i en rund burgunder skive med lys kant.
  const KANIKON = "<i class=\"kanikon\" aria-hidden=\"true\"></i>"
  const KANMERKE = `<span class="kanmerke" title="Kan bestilles nå">${KANIKON}<span class="skjult">Kan bestilles nå. </span></span>`
  // LINJEN UNDER SORTSNAVNET sier hva slags blomst det er: det norske artsnavnet, «Sørgeskabiosa» (valgt av Marte
  // 2026-12-28). Samme linje på flisen, i klyngen, i panelet og på sortssiden. Søket treffer også det latinske navnet.
  const under = (s) => esc(art(s).navn)
  const livsmerke = (s, t) => {
    const a = art(s)
    if (t.filtre !== "alle") return LEVETID[a.levetid]
    return `${HARDFOR[a.hardfor]} ${LEVETID[a.levetid].toLowerCase()}${a.sone ? ` · ${a.sone}` : ""}`
  }

  // ============ FILTRENE
  // kilde: idag (fylt ut), tomt (feltet finnes, men er tomt), nytt (feltet finnes ikke). Innen en gruppe gir to valg
  // sorter som har ett av dem. bryter: ett valg som slås av og på. skjult: brukes bare som fanene på slektssiden.
  const GRUPPER = [
    { id: "farge", tittel: "Farge", kilde: "idag", verdier: FARGER.map(([id]) => id), navn: (v) => FARGE[v].navn, test: (s, v) => s.grupper.includes(v) },
    { id: "bestill", tittel: "Vis bare", kilde: "idag", bryter: true, verdier: ["1"], navn: () => "Kan bestilles nå", test: (s) => s.bestilles },
    { id: "livssyklus", tittel: "Livssyklus", kilde: "idag", verdier: ["ettarig", "toarig", "flerarig"], navn: (v) => LEVETID[v], test: (s, v) => art(s).levetid === v },
    {
      id: "kulde", tittel: "Tåler kulde", kilde: "nytt", verdier: ["hardfor", "halvhardfor", "varmekjaer"],
      navn: (v) => HARDFOR[v], hint: (v) => HARDFOR_HINT[v], test: (s, v) => art(s).hardfor === v,
    },
    {
      id: "blomst", tittel: "Blomsten", kilde: "idag", verdier: ["liten", "middels", "stor"],
      navn: (v) => ({ liten: "Under 5 cm", middels: "5–7 cm", stor: "8 cm eller mer" })[v],
      test: (s, v) => (v === "stor" ? s.cm[1] >= 8 : v === "middels" ? s.cm[1] >= 5 && s.cm[1] < 8 : s.cm[1] < 5),
    },
    { id: "vaseliv", tittel: "Vaseliv", kilde: "nytt", verdier: ["7", "10"], navn: (v) => ({ 7: "Minst en uke", 10: "Minst ti dager" })[v], test: (s, v) => s.vaseliv[0] >= +v },
    { id: "bonde", tittel: "Dyrkes av", kilde: "idag", verdier: Object.keys(BONDER), navn: (v) => BONDER[v].merke, test: (s, v) => s.bonder.some((b) => b.bonde === v) },
    {
      id: "hoyde", tittel: "Høyde", kilde: "tomt", flere: true, verdier: ["lav", "middels", "hoy"],
      navn: (v) => ({ lav: "Under 40 cm", middels: "40–80 cm", hoy: "Over 80 cm" })[v],
      test: (s, v) => (v === "lav" ? s.hoyde[1] < 40 : v === "middels" ? s.hoyde[1] >= 40 && s.hoyde[1] <= 80 : s.hoyde[1] > 80),
    },
    {
      id: "blomstrer", tittel: "Blomstrer i", kilde: "tomt", flere: true, verdier: ["5", "6", "7", "8", "9", "10"],
      navn: (v) => stor(kort(+v)), test: (s, v) => s.blomstring[0] <= +v && +v <= s.blomstring[1],
    },
    { id: "lys", tittel: "Lys", kilde: "tomt", flere: true, verdier: ["sol", "halvskygge", "skygge"], navn: stor, test: (s, v) => s.lys.includes(v) },
    { id: "art", tittel: "Art", kilde: "idag", skjult: true, verdier: Object.keys(ARTER), navn: (v) => ARTER[v].navn, test: (s, v) => s.art === v },
  ]
  const GRUPPE = Object.fromEntries(GRUPPER.map((g) => [g.id, g]))

  // ============ TILSTANDEN står i adressen: ?q=&farge=rosa&livssyklus=flerarig&visning=foto&sort=banana-scoop
  const BEHOLD = ["ren", "rolig", "kapsel"]
  const lesAdresse = (sok) => {
    const p = new URLSearchParams(sok)
    const valg = {}
    for (const g of GRUPPER) {
      const v = (p.get(g.id) || "").split(",").filter((x) => g.verdier.includes(x))
      if (v.length) valg[g.id] = g.bryter ? ["1"] : [...new Set(v)]
    }
    return {
      q: (p.get("q") || "").trim().slice(0, 60),
      valg,
      sort: p.get("sort") || null,
      antall: [60, 300].includes(+p.get("antall")) ? +p.get("antall") : 15,
      filtre: p.get("filtre") === "idag" ? "idag" : "alle",
      visning: p.get("visning") === "foto" ? "foto" : p.get("visning") === "hoder" ? "hoder" : null,
      enart: p.get("enart") === "1",
      // Skissens brytere for stor skjerm: menyen flyter over innholdet eller står ved siden av, og raden over blomstene.
      meny: p.get("meny") === "over" ? "over" : "ved",
      rad: ["full", "farger"].includes(p.get("rad")) ? p.get("rad") : "ingen",
      // Flisen: hel (standard) lar fotoet dekke hele flisen med fargen over nedenfra, felt er bildet i øvre del.
      flis: p.get("flis") === "felt" ? "felt" : "hel",
      ekstra: Object.fromEntries(BEHOLD.filter((n) => p.has(n)).map((n) => [n, p.get(n)])),
    }
  }
  // Foto er standard (Marte 2026-12-28): man ser hele planten, og blomsterhodet kommer fram når pekeren er over.
  const visning = (t) => t.visning || "foto"

  const adresse = (t, endre = {}) => {
    const n = { ...t, ...endre, valg: endre.valg ?? t.valg }
    const p = new URLSearchParams()
    if (n.q) p.set("q", n.q)
    for (const g of GRUPPER) {
      if (n.valg[g.id]?.length) p.set(g.id, n.valg[g.id].join(","))
    }
    if (n.visning) p.set("visning", n.visning)
    if (n.sort) p.set("sort", n.sort)
    if (n.antall !== 15) p.set("antall", n.antall)
    if (n.filtre === "idag") p.set("filtre", "idag")
    if (n.enart) p.set("enart", "1")
    if (n.meny !== "ved") p.set("meny", n.meny)
    if (n.rad !== "ingen") p.set("rad", n.rad)
    if (n.flis === "felt") p.set("flis", "felt")
    for (const [k, v] of Object.entries(n.ekstra || {})) p.set(k, v)
    const s = p.toString().replace(/%2C/g, ",")
    return s ? `?${s}` : "?"
  }

  const medVerdi = (t, gid, v) => {
    const g = GRUPPE[gid]
    const har = t.valg[gid] || []
    const ny = har.includes(v) ? har.filter((x) => x !== v) : g.bryter ? [v] : [...har, v]
    const valg = { ...t.valg }
    if (ny.length) valg[gid] = ny
    else delete valg[gid]
    return { ...t, valg, sort: null }
  }
  const utenGruppe = (t, gid) => {
    const valg = { ...t.valg }
    delete valg[gid]
    return { ...t, valg, sort: null }
  }
  // «Fjern alle» tar filtrene og søket, men ikke fanen for arten på slektssiden og ikke visningen.
  const nullstilt = (t) => ({ ...t, q: "", valg: t.valg.art ? { art: t.valg.art } : {}, sort: null })
  const synligeValg = (t) => grupperFor(t).filter((g) => !g.skjult)
  const harValg = (t) => Boolean(t.q || synligeValg(t).some((g) => t.valg[g.id]?.length))

  const grupperFor = (t) => GRUPPER.filter((g) => t.filtre === "alle" || g.kilde === "idag")

  // ============ SØK: hvert ord må være begynnelsen på et ord i navnet, serien, fargen, slekten og arten (norsk og
  // latinsk, uansett hva linjen under navnet viser), livssyklusen eller bøndene.
  const tekster = new WeakMap()
  const tekstFor = (s) => {
    if (!tekster.has(s)) {
      const a = art(s)
      tekster.set(s, [
        s.fullt, SERIER[s.serie] || "", s.farge, ...s.grupper.map((g) => FARGE[g].navn), SLEKT.navn, SLEKT.norsk, a.navn, a.latinsk, ...a.andre,
        LEVETID[a.levetid], a.levetid === "flerarig" ? "flerårig" : "", HARDFOR[a.hardfor], ...s.bonder.map((b) => BONDER[b.bonde].merke),
        "snittblomst", s.bestilles ? "bestilles" : "",
      ].join(" ").toLowerCase().split(/[\s·,]+/).filter(Boolean))
    }
    return tekster.get(s)
  }
  const sokPasser = (s, q) => !q || q.toLowerCase().split(/\s+/).filter(Boolean).every((o) => tekstFor(s).some((w) => w.startsWith(o)))

  const passer = (s, g, valgte) => valgte.some((v) => g.test(s, v))
  const treff = (alle, t, unntak = null) =>
    alle.filter((s) => sokPasser(s, t.q) && grupperFor(t).every((g) => g.id === unntak || !t.valg[g.id]?.length || passer(s, g, t.valg[g.id])))

  // Antall med hver verdi, gitt alt annet som er valgt. finnes: verdiene som finnes i biblioteket i det hele tatt.
  const telling = (alle, t) => {
    const ut = { finnes: {} }
    for (const g of grupperFor(t)) {
      const grunn = treff(alle, t, g.id)
      ut[g.id] = Object.fromEntries(g.verdier.map((v) => [v, grunn.filter((s) => g.test(s, v)).length]))
      ut.finnes[g.id] = g.verdier.filter((v) => (t.valg[g.id] || []).includes(v) || alle.some((s) => g.test(s, v)))
    }
    return ut
  }
  // En gruppe der hele biblioteket bare har én verdi, vises ikke. Ellers står gruppene fast, og valg med null treff blir grå.
  const synligeGrupper = (t, tall) =>
    synligeValg(t).filter((g) => {
      if (t.valg[g.id]?.length) return true
      return g.bryter ? tall.finnes[g.id].length > 0 : tall.finnes[g.id].length > 1
    })

  const fargerekke = (s) => FARGER.findIndex(([id]) => id === s.grupper[0])
  // Etter hovedfargen, de ensfargede først, og kopiene (60 og 300) i runder, så like hoder ikke står side om side.
  const ordne = (liste) => [...liste].sort((a, b) => (a.nr || 1) - (b.nr || 1) || fargerekke(a) - fargerekke(b) || (a.bilde ? 0 : 1) - (b.bilde ? 0 : 1) || (a.grupper[1] ? 1 : 0) - (b.grupper[1] ? 1 : 0) || a.fullt.localeCompare(b.fullt, "nb"))

  // ============ SMÅBITER
  const prikk = (grupper) => `<i class="prikk" style="--f:${FARGE[grupper[0]].hex};--f2:${FARGE[grupper[1] || grupper[0]].hex}" aria-hidden="true"></i>`
  const sortlenke = (s) => `bibliotek-ny-sort.html?sort=${s.handle}`
  // Bonden uten bilde: anemonetegningen i den runde plassen, som i butikken. Står til Marte har sagt om den skal bort.
  const ansikt = (bonde) =>
    bonde.bilde
      ? `<span class="ansikt"><img src="${bonde.bilde}" alt="" style="--fokus:${bonde.fokus};--zoom:${bonde.zoom}"></span>`
      : "<span class=\"ansikt tegnet\"><i></i></span>"

  // Fakta som merker. Stiplet kant og ◇: oppdiktet (tomt felt eller nytt felt).
  const merker = (s, t, { alt = false } = {}) => {
    const opp = t.filtre === "alle"
    return `<ul class="merker">${[
      `<li>${prikk(s.grupper)}${esc(stor(s.farge))}</li>`,
      `<li>${cm(s.cm)} blomst</li>`,
      opp ? `<li class="m-opp m-liv">${livsmerke(s, t)} ${OPP}</li>` : `<li class="m-liv">${livsmerke(s, t)}</li>`,
      opp && `<li class="m-opp">${s.vaseliv[0]}–${s.vaseliv[1]} dager i vase ${OPP}</li>`,
      opp && `<li class="m-opp">${cm(s.hoyde)} høy ${OPP}</li>`,
      alt && opp && `<li class="m-opp">Blomstrer ${kort(s.blomstring[0])}–${kort(s.blomstring[1])} ${OPP}</li>`,
      alt && opp && `<li class="m-opp">Sol ${OPP}</li>`,
      alt && "<li>Snittblomst</li>",
    ].filter(Boolean).join("")}</ul>`
  }

  const dyrkere = (s) => {
    if (!s.bonder.length) {
      return "<p class=\"ingenbonde\"><b>Ingen bonde dyrker den ennå.</b> Følg sorten, så får du e-post når den kan bestilles.</p>"
    }
    const rad = (b) => {
      const bonde = BONDER[b.bonde]
      const d = b.dropp && DROPP[b.dropp]
      return `<li><a class="dyrker" href="#"><span class="ansiktramme">${ansikt(bonde)}</span><span><b>${esc(bonde.merke)}</b><span>${d ? `Bestill innen ${d.frist}. Sendes i ${d.sendes}.` : "Dyrker den, men har ikke åpnet et dropp."}</span></span></a></li>`
    }
    // Overskriften sier hva bøndene under den gjør (Marte 2026-12-28): «Kan bestilles av» står bare over dem som har
    // åpnet et dropp. De andre står under «Dyrkes også av», eller «Dyrkes av» når ingen har åpnet.
    const liste = (tittel, bonder) => `<p class="smalltittel">${tittel}</p><ul class="dyrkere">${bonder.map(rad).join("")}</ul>`
    const apne = s.bonder.filter((b) => b.dropp && DROPP[b.dropp])
    const andre = s.bonder.filter((b) => !(b.dropp && DROPP[b.dropp]))
    if (!apne.length) return liste("Dyrkes av", andre)
    return liste(`${KANIKON}Kan bestilles av`, apne) + (andre.length ? liste("Dyrkes også av", andre) : "")
  }
  const dyrkesKort = (s) => (s.bonder.length ? `Dyrkes av ${s.bonder.map((b) => BONDER[b.bonde].merke).join(" og ")}` : "Ingen bonde ennå")

  const folg = (navn, stor = false) => `<button type="button" class="folg${stor ? " stor" : ""}" aria-pressed="false" data-folg="${esc(navn)}"><i aria-hidden="true"></i><span>Følg</span></button>`

  // ============ VALG. Utenfor arket er valgene lenker til den nye adressen. I arket er de knapper i et utkast.
  // pre skiller samme valg på to steder (raden og menyen), så fokus kommer tilbake til riktig sted etter et valg.
  const valg = (t, g, v, n, { som = "lenke", klasse = "valg", innhold, pre = "" } = {}) => {
    const på = (t.valg[g.id] || []).includes(v)
    const nokkel = `${pre ? `${pre}-` : ""}${g.id}:${v}`
    const tekst = innhold ?? `${g.id === "farge" ? prikk([v]) : g.id === "bestill" ? KANIKON : ""}<span class="vnavn">${esc(g.navn(v))}${g.hint ? `<span class="hint"> · ${g.hint(v)}</span>` : ""}</span>`
    const tallet = `<small>${n}<span class="skjult"> ${n === 1 ? "sort" : "sorter"}</span></small>`
    if (!på && n === 0) return `<span class="${klasse} av" aria-disabled="true" data-nokkel="${nokkel}">${tekst}${tallet}</span>`
    if (som === "knapp") return `<button type="button" class="${klasse}" aria-pressed="${på}" data-utkast="${nokkel}" data-nokkel="ark-${nokkel}">${tekst}${tallet}</button>`
    return `<a class="${klasse}" href="${esc(adresse(medVerdi(t, g.id, v)))}"${på ? " aria-current=\"true\"" : ""} data-nokkel="${nokkel}">${tekst}${tallet}</a>`
  }

  const merkeKilde = (g) => (g.kilde === "idag" ? "" : ` ${OPP}<span class="kilde">${g.kilde === "tomt" ? "tomt i dag" : "nytt felt"}</span>`)
  const gruppe = (t, g, tall, opts = {}) => {
    const id = `${opts.pre || "g"}-${g.id}`
    return `<div class="gruppe g-${g.id}" role="group" aria-labelledby="${id}"><p class="gtittel" id="${id}">${g.tittel}${merkeKilde(g)}</p><div class="gvalg">${tall.finnes[g.id].map((v) => valg(t, g, v, tall[g.id][v], { som: opts.som, pre: opts.som ? "" : opts.pre })).join("")}</div></div>`
  }
  // Hovedfiltrene først. Høyde, blomstring og lys er tomme i dag, så de står for seg under en stiplet strek.
  const alleGrupper = (t, tall, opts = {}) => {
    const synlige = synligeGrupper(t, tall).filter((g) => !(opts.uten || []).includes(g.id))
    const fremme = synlige.filter((g) => !g.flere)
    const senere = synlige.filter((g) => g.flere)
    return `<div class="grupper">${fremme.map((g) => gruppe(t, g, tall, opts)).join("")}</div>${senere.length ? `<div class="grupper nye"><p class="nyetittel">Når feltene er fylt ut ${OPP}</p>${senere.map((g) => gruppe(t, g, tall, opts)).join("")}</div>` : ""}`
  }

  const valgte = (t) => {
    if (!harValg(t)) return ""
    const chips = []
    if (t.q) chips.push(`<a class="valgt" href="${esc(adresse({ ...t, q: "", sort: null }))}" data-nokkel="fjern-q" aria-label="Fjern søket ${esc(t.q)}">«${esc(t.q)}»<i aria-hidden="true"></i></a>`)
    for (const g of synligeValg(t)) {
      for (const v of t.valg[g.id] || []) {
        chips.push(`<a class="valgt" href="${esc(adresse(medVerdi(t, g.id, v)))}" data-nokkel="fjern-${g.id}:${v}" aria-label="Fjern ${esc(g.navn(v))}">${g.id === "farge" ? prikk([v]) : ""}${esc(g.navn(v))}<i aria-hidden="true"></i></a>`)
      }
    }
    return `<div class="valgte"><span class="skjult">Valgt:</span>${chips.join("")}<a class="fjernalle" href="${esc(adresse(nullstilt(t)))}" data-nokkel="fjernalle">Fjern alle</a></div>`
  }

  const antallTekst = (n, total) => (n === total ? sorter(total) : `${n} av ${sorter(total)}`)
  const antallValgt = (t) => synligeValg(t).reduce((a, g) => a + (t.valg[g.id] || []).length, 0) + (t.q ? 1 : 0)

  const tomt = (alle, t) => {
    const forslag = []
    if (t.q) forslag.push([`Uten «${esc(t.q)}»`, adresse({ ...t, q: "", sort: null }), treff(alle, { ...t, q: "" }).length])
    for (const g of synligeValg(t)) {
      for (const v of t.valg[g.id] || []) {
        const ny = medVerdi(t, g.id, v)
        forslag.push([`Uten ${esc(g.navn(v).toLowerCase())}`, adresse(ny), treff(alle, ny).length])
      }
    }
    // Midt i området der blomstene ellers står. Ingen tegning (Marte 2026-12-28).
    return `<div class="tomt"><p class="tomttittel">Ingen sorter passer.</p><p>Ta bort ett av valgene:</p><ul>${forslag
      .filter((f) => f[2] > 0)
      .map(([navn, href, n]) => `<li><a class="valg" href="${esc(href)}">${navn}<small>${n}</small></a></li>`)
      .join("")}</ul><p><a class="lenke" href="${esc(adresse(nullstilt(t)))}">Fjern alle valg</a></p></div>`
  }

  // Plassholderen for en sort uten bilde: den blå stiplede sirkelen med én linje tekst, uten tegning. Teksten er pynt
  // for skjermleseren (aria-hidden): navnet står i lenken, og «uten bilde» står én gang som skjult tekst.
  const plass = (klasse, tekst = "Bilde kommer") => `<span class="${klasse} utenbilde" aria-hidden="true"><small>${esc(tekst)}</small></span>`
  const UTEN = "<span class=\"skjult\">, uten bilde</span>"

  const sok = (t) => `<form class="sok" role="search" action="" method="get">
  <label class="skjult" for="q">Søk i plantebiblioteket</label>
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
  <input id="q" name="q" type="search" value="${esc(t.q)}" placeholder="Søk: navn, farge eller bonde" autocomplete="off" spellcheck="false" enterkeyhint="search">
  <button type="submit" class="skjult">Søk</button>
</form>`

  // Visningsbryteren: Hoder (klyngen) eller Foto (hele planten). Lenker, så den virker uten skript.
  const bryter = (t) => `<div class="visbryter" role="group" aria-label="Visning">${[["hoder", "Hoder"], ["foto", "Foto"]].map(([v, navn]) => `<a href="${esc(adresse({ ...t, visning: v, sort: null }))}" data-visning="${v}"${visning(t) === v ? " aria-current=\"true\"" : ""} data-nokkel="vis:${v}"><i class="vis-${v}" aria-hidden="true"></i>${navn}</a>`).join("")}</div>`

  // ============ LINJEN NEDERST PÅ MOBIL og arket den trekkes opp til. Tittelen er den lave linjen.
  const linjetekst = (alle, t) => {
    const n = treff(alle, t).length
    const v = antallValgt(t)
    return `<b>Filtre</b>${v ? ` · ${v} valgt` : ""} · ${sorter(n)}`
  }
  const arkInnhold = (alle, u) => {
    const tall = telling(alle, u)
    const n = treff(alle, u).length
    return `<div class="ark-rull">${alleGrupper(u, tall, { som: "knapp", pre: "a" })}</div>
<div class="ark-fot"><button type="button" class="lenke" data-arkfjern${harValg(u) ? "" : " disabled"}>Fjern alle</button><button type="button" class="knapp" data-arkvis${n ? "" : " disabled"}>${n ? `Vis ${sorter(n)}` : "Ingen sorter passer"}</button></div>`
  }

  // ============ HODENE (klyngen)
  // Navnelappen som kommer fram når pekeren er over hodet, har linjen under navnet som en liten andre linje.
  const hode = (s, i) => `<li style="--i:${i}"><a class="treff" href="${sortlenke(s)}" data-sort="${s.handle}" data-nokkel="sort:${s.handle}">${s.bilde ? `<img src="${s.bilde}" alt="" width="380" height="380"${i > 20 ? " loading=\"lazy\"" : ""}>` : plass("hodeplass", s.fullt)}<b${s.bilde ? "" : " class=\"skjult\""}>${navnMedOpp(s)}<span class="skjult">, </span><span class="hart">${under(s)}</span></b>${s.bestilles ? `<span class="kan" title="Kan bestilles nå">${KANIKON}<span class="skjult">, kan bestilles nå</span></span>` : ""}${s.bilde ? "" : UTEN}</a></li>`

  // Hoder per rad på stor og liten skjerm. Med få sorter blir hodene store, så klyngen fyller første skjerm.
  const per = (n) => (n <= 18 ? [6, 3] : [9, 4])
  const klynge = (liste, start = 0, n = liste.length) => {
    const [bred, smal] = per(n)
    return `<ul class="klynge" style="--per-bred:${bred};--per-smal:${smal}">${liste.map((s, i) => hode(s, start + i)).join("")}</ul>`
  }

  // ============ FLISENE (foto). Hele planten på en flis tonet i blomstens farge. Pekeren over: flisen løfter seg,
  // blomsterhodet kommer fram i hjørnet, og linjen under navnet sier hvem som dyrker den. Trykk: samme panel som hodene.
  // Bildet på flisen, ?flis=hel (standard): et foto med bakgrunn dekker hele flisen, og flisens farge legger seg over
  // nedenfra bak teksten, som på droppkortene. ?flis=felt: fotoet fyller øvre del og toner ut i fargen. Frilagte stilker
  // står på fargen i begge, over teksten. Har sorten bare et blomsterhode, står det stort. Uten bilde: plassholderen.
  // Samme høyde i alle tilfeller.
  const flisbilde = (s, i) => {
    const lat = i > 9 ? " loading=\"lazy\"" : ""
    if (s.foto) return `<img class="fstilk ffoto" src="${s.foto.url}" alt="" width="900" height="600" style="--fokus:${s.foto.fokus}"${lat}>`
    if (s.stilker) return `<img class="fstilk" src="${s.stilker}" alt="" width="711" height="760"${lat}>`
    if (s.bilde) return `<img class="fstilk fhodestor" src="${s.bilde}" alt="" width="380" height="380"${lat}>`
    return plass("fstilk")
  }
  const flis = (s, i, t) => {
    const hjorne = (s.foto || s.stilker) && s.bilde
    const hel = t.flis !== "felt" && s.foto
    const bak = hel ? `<img class="fbak" src="${s.foto.url}" alt="" width="900" height="600" style="--fokus:${s.foto.fokus}"${i > 9 ? " loading=\"lazy\"" : ""}>` : ""
    return `<li class="flis${s.foto ? " flis-foto" : ""}${hel ? " flis-hel" : ""}" style="--i:${i};--t:${FARGE[s.grupper[0]].hex};--t2:${FARGE[s.grupper[1] || s.grupper[0]].hex}"><a class="flislenke" href="${sortlenke(s)}" data-sort="${s.handle}" data-nokkel="sort:${s.handle}">${bak}<span class="fbilde">${hel ? "" : flisbilde(s, i)}${hjorne ? `<img class="fhode" src="${s.bilde}" alt="" width="380" height="380" loading="lazy">` : ""}</span>${s.bestilles ? KANMERKE : ""}<span class="ftekst"><b>${navnMedOpp(s)}${s.foto || s.stilker || s.bilde ? "" : UTEN}</b><span class="fart">${under(s)}</span><span class="fom">${prikk(s.grupper)}${esc(stor(s.farge))} · ${cm(s.cm)}</span><span class="fmer" aria-hidden="true">${dyrkesKort(s)}</span></span></a></li>`
  }
  const fliser = (liste, t, start = 0) => `<ul class="fliser">${liste.map((s, i) => flis(s, start + i, t)).join("")}</ul>`

  // Treffene i valgt visning. Over 60 sorter samles de etter hovedfargen, og hver sort står én gang. De første radene
  // vises, resten ligger i en <details> som virker uten skript.
  const treffliste = (alle, t) => {
    const liste = ordne(treff(alle, t))
    if (!liste.length) return tomt(alle, t)
    const foto = visning(t) === "foto"
    const tegn = (l, start, n) => (foto ? fliser(l, t, start) : klynge(l, start, n))
    if (liste.length > 60) {
      const forst = foto ? 10 : 18
      let i = 0
      return FARGER.map(([id]) => [id, liste.filter((s) => s.grupper[0] === id)]).filter(([, l]) => l.length).map(([id, l]) => {
        const vis = l.slice(0, forst)
        const rest = l.slice(forst)
        const ut = `<section class="fargebolk" aria-labelledby="fb-${id}"><h2 id="fb-${id}">${prikk([id])}${FARGE[id].navn} <small>${sorter(l.length)}</small></h2>${tegn(vis, i, liste.length)}${rest.length ? `<details class="resten"><summary><span class="pil">Vis ${rest.length} til</span></summary>${tegn(rest, i + forst, liste.length)}</details>` : ""}</section>`
        i += l.length
        return ut
      }).join("")
    }
    return tegn(liste, 0, liste.length)
  }

  // Knappen som åpner menyen til venstre. aria-expanded settes av skriptet. Tallet er hvor mange filtre som er valgt,
  // eller i raden «full» hvor mange som er valgt utenom fargene og snarveiene.
  const menyknapp = (t, { tekst = "Filtre", n = antallValgt(t) - (t.q ? 1 : 0), nokkel = "menyknapp" } = {}) =>
    `<button type="button" class="valg menyknapp" aria-expanded="false" aria-controls="meny" data-menyknapp data-nokkel="${nokkel}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>${tekst}${n > 0 ? ` <b class="merketall">${n}<span class="skjult"> valgt</span></b>` : ""}</button>`

  // Raden over blomstene på stor skjerm, etter ?rad=: full (fargene, snarveiene og «Flere filtre»), farger (fargene og
  // «Filtre») eller ingen (bare «Filtre», og den står på linjen med tittelen). Fargene står alltid i markeringen, for
  // på mobil er raden den samme som før.
  const SNARVEI = [["bestill", "1"], ["livssyklus", "ettarig"], ["livssyklus", "flerarig"], ["blomst", "stor"]]
  const filtre = (alle, t) => {
    const tall = telling(alle, t)
    const farge = GRUPPE.farge
    const snarveier = SNARVEI.filter(([g, v]) => tall.finnes[g]?.includes(v))
      .map(([g, v]) => valg(t, GRUPPE[g], v, tall[g][v], { klasse: "valg snarvei", innhold: `${g === "bestill" ? KANIKON : ""}<span class="vnavn">${g === "blomst" ? "Store blomster" : esc(GRUPPE[g].navn(v))}</span>` }))
    const andre = antallValgt(t) - (t.q ? 1 : 0) - (t.valg.farge || []).length - SNARVEI.filter(([g, v]) => (t.valg[g] || []).includes(v)).length
    const knapp = t.rad === "full" ? menyknapp(t, { tekst: "Flere filtre", n: andre }) : menyknapp(t)
    return `<div class="fargerad" role="group" aria-label="Farge">${tall.finnes.farge.map((v) => valg(t, farge, v, tall.farge[v], { klasse: "fargevalg" })).join("")}</div>
<div class="snarveier" role="group" aria-label="Snarveier">${t.rad === "full" ? snarveier.join("") : ""}${knapp}</div>`
  }
  // Knappen ved tittelen når raden er «ingen».
  const toppknapp = (t) => (t.rad === "ingen" ? menyknapp(t, { nokkel: "menyknapp-topp" }) : "")

  // MENYEN TIL VENSTRE: alle gruppene, antallet og «Fjern alle». Valgene virker med en gang (lenker), som raden.
  const meny = (alle, t) => {
    const n = treff(alle, t).length
    return `<div class="menytopp"><h2 id="menytittel" tabindex="-1">Filtre</h2><p class="antall">${antallTekst(n, alle.length)}</p><button type="button" class="rund lukk" data-lukkmeny aria-label="Lukk filtrene"></button></div>
<div class="menyrull">${alleGrupper(t, telling(alle, t), { pre: "m" })}</div>
<div class="menyfot">${harValg(t) ? `<a class="fjernalle" href="${esc(adresse(nullstilt(t)))}" data-nokkel="m-fjernalle">Fjern alle</a>` : "<span class=\"dus\">Ingenting valgt</span>"}</div>`
  }

  // Den valgte sorten: panelet til høyre på stor skjerm, arket fra bunnen på mobil. Likt i begge visningene.
  const detalj = (s, t, teller = "") => `<div class="dtopp">${teller}<button type="button" class="rund forrige" data-bla="-1" aria-label="Forrige sort"></button><button type="button" class="rund neste" data-bla="1" aria-label="Neste sort"></button><button type="button" class="rund lukk" data-lukkvalg aria-label="Lukk"></button></div>
<div class="dbilde${s.foto ? " dbilde-foto" : ""}">${s.foto ? `<img class="dstilk dfoto" src="${s.foto.url}" alt="" width="900" height="600" style="--fokus:${s.foto.fokus}">` : s.stilker ? `<img class="dstilk" src="${s.stilker}" alt="" width="711" height="760">` : s.bilde ? `<img class="dstilk" src="${s.bilde}" alt="" width="380" height="380">` : plass("dstilk")}${(s.foto || s.stilker) && s.bilde ? `<img class="dhode" src="${s.bilde}" alt="" width="380" height="380">` : ""}</div>
<div class="dtekst"><h2 id="dnavn" tabindex="-1">${navnMedOpp(s)}</h2><p class="serie">${underMedSerie(s)}</p>${merker(s, t)}${dyrkere(s)}
<div class="handling"><a class="knapp" href="${sortlenke(s)}">Se hele sorten</a>${folg(s.fullt)}</div></div>`

  // Panelet og sortssiden: samme linje som flisen, under navnet, og serien etter.
  const underMedSerie = (s) => `${under(s)}${s.serie ? ` · ${SERIER[s.serie]}-serien` : ""}`

  globalThis.BIBMAL = {
    GRUPPER, GRUPPE, LEVETID, HARDFOR, esc, stor, kort, cm, sorter, OPP, art, livsmerke, lesAdresse, visning, adresse, medVerdi,
    utenGruppe, nullstilt, harValg, grupperFor, treff, telling, synligeGrupper, ordne, prikk, sortlenke, ansikt, merker,
    dyrkere, folg, valg, gruppe, alleGrupper, valgte, antallTekst, antallValgt, tomt, sok, bryter, linjetekst, arkInnhold,
    hode, klynge, flis, fliser, treffliste, plass, under, underMedSerie, filtre, menyknapp, toppknapp, meny, detalj, navnMedOpp,
  }
})()

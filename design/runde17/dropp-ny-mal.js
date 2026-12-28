// RUNDE 17: markeringen i «Alle dropp» (dropp-ny.html). Rene funksjoner fra tilstand til HTML.
// Brukes av dropp-ny.js i nettleseren og av dropp-ny-lag.js, som skriver standardtilstanden inn i siden så den virker uten skript.
// Tilstanden står i adressen: ?tilstand=flere|ett|ingen|sluttsalg|kommer|tomt &antall=5|20 &topp=stor|middels|lav &hjelp=lenke|flytende
// &hoder=av|rad|klynge &ki=skjul|vis &tittel=av|over &kortbilde=halv|hel|felt|av &toppfarge=lys|bilde &radfarge=av|pa &hover=rolig|flipp|tekst &sorter=30 &apne=2|3|4|7 &bilde=uten &kapsel=1 &rolig=1,
// og filtrene &sending=post,henting &sted=stavanger &livssyklus=flerarig &bruk=snittblomst &blomst=skabiosa &farge=rosa,hvit.

(() => {
  const D = globalThis.DROPPDATA
  const OPP = "<span class=\"opp\" title=\"Oppdiktet i skissen: finnes ikke på droppet i dag\">◇</span>"

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  const slug = (s) => s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-")
  const liste = (ord) => (ord.length < 2 ? ord.join("") : `${ord.slice(0, -1).join(", ")} og ${ord.at(-1)}`)
  const flertall = (n, en, flere) => `${n} ${n === 1 ? en : flere}`

  // ============ ADRESSEN
  const TILSTANDER = ["flere", "ett", "ingen", "sluttsalg", "kommer", "tomt"]
  // Filtergruppene i adressen. Livssyklus og bruk står i samme liste («Kategori»), men er to grupper.
  const GRUPPER = ["sending", "sted", "livssyklus", "bruk", "blomst", "farge"]
  const STANDARD = { tilstand: "flere", antall: 5, topp: "middels", hjelp: "flytende", hoder: "rad", ki: "skjul", tittel: "av", kortbilde: "halv", toppfarge: "lys", radfarge: "av", hover: "rolig" }

  const lesAdresse = (sok) => {
    const p = new URLSearchParams(sok)
    const verdi = (navn, lov, std) => (lov.includes(p.get(navn)) ? p.get(navn) : std)
    const t = {
      tilstand: verdi("tilstand", TILSTANDER, STANDARD.tilstand),
      antall: p.get("antall") === "20" ? 20 : 5,
      topp: verdi("topp", ["stor", "middels", "lav"], STANDARD.topp),
      hjelp: verdi("hjelp", ["lenke", "flytende"], STANDARD.hjelp),
      hoder: verdi("hoder", ["av", "rad", "klynge"], STANDARD.hoder),
      ki: verdi("ki", ["skjul", "vis"], STANDARD.ki),
      tittel: verdi("tittel", ["av", "over"], STANDARD.tittel),
      kortbilde: verdi("kortbilde", ["halv", "hel", "felt", "av"], STANDARD.kortbilde),
      toppfarge: verdi("toppfarge", ["lys", "bilde"], STANDARD.toppfarge),
      radfarge: verdi("radfarge", ["av", "pa"], STANDARD.radfarge),
      hover: verdi("hover", ["rolig", "flipp", "tekst"], STANDARD.hover),
      sorter: p.get("sorter") === "30" ? 30 : 0,
      apne: ["2", "3", "4", "7"].includes(p.get("apne")) ? +p.get("apne") : 0,
      bilde: p.get("bilde") === "uten" ? "uten" : "med",
      kapsel: p.get("kapsel") === "1",
      rolig: p.get("rolig") === "1",
    }
    for (const g of GRUPPER) t[g] = (p.get(g) || "").split(",").filter(Boolean)
    // Tomt resultat: 20 dropp, og henting i Tromsø, som ingen tilbyr.
    if (t.tilstand === "tomt" && !GRUPPER.some((g) => t[g].length)) {
      t.sending = ["henting"]
      t.sted = ["tromso"]
    }
    return t
  }

  const adresse = (t) => {
    const p = new URLSearchParams()
    if (t.tilstand !== STANDARD.tilstand) p.set("tilstand", t.tilstand)
    if (t.antall !== STANDARD.antall) p.set("antall", String(t.antall))
    for (const k of ["topp", "hjelp", "hoder", "ki", "tittel", "kortbilde", "toppfarge", "radfarge", "hover"]) if (t[k] !== STANDARD[k]) p.set(k, t[k])
    if (t.apne) p.set("apne", String(t.apne))
    if (t.sorter) p.set("sorter", String(t.sorter))
    if (t.bilde === "uten") p.set("bilde", "uten")
    if (t.kapsel) p.set("kapsel", "1")
    if (t.rolig) p.set("rolig", "1")
    for (const g of GRUPPER) if (t[g].length) p.set(g, t[g].join(","))
    const s = p.toString().replace(/%2C/g, ",")
    return s ? `?${s}` : "?"
  }
  const utenFiltre = (t) => ({ ...t, ...Object.fromEntries(GRUPPER.map((g) => [g, []])) })

  // ============ FILTRENE
  // Hvilke verdier et dropp har i hver gruppe. Livssyklus, bruk, blomst og farge er regnet ut fra sortene (dropp-ny-data.js).
  const verdier = (d, g) => {
    // Et dropp som kan både sendes og hentes, har begge verdiene og treffer begge valgene.
    if (g === "sending") return d.levering === "begge" ? ["post", "henting"] : [d.levering]
    if (g === "sted") return [...new Set(d.bonder.map((b) => slug(D.BONDER[b].sted)))]
    if (g === "livssyklus") return d.livssyklus
    if (g === "bruk") return d.bruk
    if (g === "blomst") return d.slekter
    return d.farger
  }
  // I samme gruppe: ett av valgene (eller). Mellom gruppene: alle (og).
  const passer = (d, t, utenom) => GRUPPER.every((g) => g === utenom || !t[g].length || verdier(d, g).some((v) => t[g].includes(v)))
  const treff = (alle, t) => alle.filter((d) => passer(d, t))

  const stedNavn = (alle) => {
    const navn = {}
    for (const d of alle) for (const b of d.bonder) navn[slug(D.BONDER[b].sted)] = D.BONDER[b].sted
    return navn
  }

  const TITLER = { sending: "Sending", sted: "Sted", livssyklus: "Livssyklus", bruk: "Bruk", blomst: "Blomst", farge: "Farge" }
  // Gruppene med valg og antall treff på hvert valg. Antallet er treffene med de andre gruppenes valg, så det sier
  // hva man får om man velger det. En gruppe med bare én verdi blant droppene skjules: den kan ikke skille noe.
  // Valgene står i fast rekkefølge (ordene i dropp-ny-data.js), stedene og blomstene alfabetisk.
  const grupper = (alle, t) => {
    const alternativer = {
      sending: D.SENDING,
      sted: Object.entries(stedNavn(alle)).sort((a, b) => a[1].localeCompare(b[1], "nb")),
      livssyklus: D.LIVSSYKLUS,
      bruk: D.BRUK,
      blomst: Object.entries(D.SLEKTER).sort((a, b) => a[1].localeCompare(b[1], "nb")),
      farge: D.FARGER.map(([id, navn]) => [id, navn]),
    }
    return GRUPPER.map((g) => {
      const finnes = new Set(alle.flatMap((d) => verdier(d, g)))
      // Et valg som alle droppene har, skjules også: det kan ikke skille noe.
      const alleHar = (id) => alle.every((d) => verdier(d, g).includes(id))
      const valg = alternativer[g]
        .filter(([id]) => (finnes.has(id) && !alleHar(id)) || t[g].includes(id))
        .map(([id, navn]) => ({
          id, navn,
          antall: alle.filter((d) => passer(d, t, g) && verdier(d, g).includes(id)).length,
          valgt: t[g].includes(id),
          hex: g === "farge" ? D.FARGER.find((f) => f[0] === id)?.[2] : null,
        }))
      return { g, tittel: TITLER[g], valg, skjult: finnes.size < 2 || !valg.length, opp: g === "sending" }
    })
  }

  const veksle = (t, g, id) => ({ ...t, [g]: t[g].includes(id) ? t[g].filter((x) => x !== id) : [...t[g], id] })
  const antallValgt = (t) => GRUPPER.reduce((n, g) => n + t[g].length, 0)

  const IKON = {
    post: "<svg class=\"ikon\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M3 6.5h14v9H3z M3 6.5l7 5 7-5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></svg>",
    henting: "<svg class=\"ikon\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M10 18s-5.5-5.2-5.5-9.2a5.5 5.5 0 0 1 11 0C15.5 12.8 10 18 10 18z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"10\" cy=\"8.6\" r=\"2\" fill=\"currentColor\"/></svg>",
    kart: "<svg class=\"ikon\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M2.5 5.5l5-2 5 2 5-2v11l-5 2-5-2-5 2z M7.5 3.5v11 M12.5 5.5v11\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></svg>",
  }

  // Et valg som pille (sending på linjen, og alt i arket på mobil).
  const valgKnapp = (t, g, v) => {
    const prikk = v.hex ? `<i class="prikk" style="--f: ${v.hex}" aria-hidden="true"></i>` : g === "sending" ? IKON[v.id] : ""
    const av = !v.valgt && v.antall === 0
    const innhold = `${prikk}<span class="vnavn">${esc(v.navn)}</span><small>${v.antall}<span class="skjult"> dropp</span></small>`
    return av
      ? `<span class="valg av" role="link" aria-disabled="true" data-nokkel="${g}:${v.id}">${innhold}</span>`
      : `<a class="valg" href="${adresse(veksle(t, g, v.id))}" data-nokkel="${g}:${v.id}"${v.valgt ? " aria-current=\"true\"" : ""}>${innhold}</a>`
  }

  // Et valg som rad i en nedtrekksliste: avkrysningsruten, navnet og antallet. Piltastene flytter, mellomrom velger.
  const listeValg = (t, g, v) => {
    const prikk = v.hex ? `<i class="prikk" style="--f: ${v.hex}" aria-hidden="true"></i>` : ""
    const av = !v.valgt && v.antall === 0
    const innhold = `<i class="boks" aria-hidden="true"></i>${prikk}<span class="vnavn">${esc(v.navn)}</span><small>${v.antall}<span class="skjult"> dropp</span></small>`
    const felles = `role="menuitemcheckbox" aria-checked="${v.valgt}" data-nokkel="${g}:${v.id}" data-sok="${esc(v.navn.toLowerCase())}"`
    return av
      ? `<span class="listevalg av" ${felles} aria-disabled="true" tabindex="-1">${innhold}</span>`
      : `<a class="listevalg" ${felles} href="${adresse(veksle(t, g, v.id))}" tabindex="-1">${innhold}</a>`
  }

  // Nedtrekkslistene på linjen: Sted, Kategori (livssyklus og bruk), Blomst og Farge. Søk når listen er lang, og «Fjern» for listen.
  const LISTER = [
    { id: "sted", navn: "Sted", grupper: ["sted"], sok: "Søk etter sted" },
    { id: "kategori", navn: "Kategori", grupper: ["livssyklus", "bruk"] },
    { id: "blomst", navn: "Blomst", grupper: ["blomst"], sok: "Søk etter blomst" },
    { id: "farge", navn: "Farge", grupper: ["farge"] },
  ]
  const SOK_FRA = 7
  const nedtrekk = (gr, t, l) => {
    const deler = l.grupper.map((g) => gr.find((x) => x.g === g)).filter((x) => x && !x.skjult)
    if (!deler.length) return ""
    const n = l.grupper.reduce((s, g) => s + t[g].length, 0)
    const antallValg = deler.reduce((s, x) => s + x.valg.length, 0)
    const sok = l.sok && antallValg > SOK_FRA ? `<input type="search" class="popsok" data-nokkel="sok:${l.id}" placeholder="${l.sok}" aria-label="${l.sok}" autocomplete="off">` : ""
    const innhold = deler.map((x) => `${deler.length > 1 ? `<p class="poptittel" id="pt-${x.g}">${x.tittel}</p>` : ""}<div class="poprader" role="group" aria-label="${x.tittel}">${x.valg.map((v) => listeValg(t, x.g, v)).join("")}</div>`).join("")
    const fjern = n ? `<a class="popfjern" href="${adresse({ ...t, ...Object.fromEntries(l.grupper.map((g) => [g, []])) })}" data-nokkel="fjern:${l.id}">Fjern</a>` : ""
    return `<details class="nedtrekk n-${l.id}" data-gruppe="${l.id}"><summary class="valg nedknapp" data-nokkel="apne:${l.id}" aria-haspopup="menu">${l.navn}${n ? `<b class="merke"><span class="skjult">, </span>${n}<span class="skjult"> valgt</span></b>` : ""}<i class="vinkel" aria-hidden="true"></i></summary><div class="pop" role="menu" aria-label="${l.navn}">${sok}${innhold}<p class="poptom" hidden>Ingen treff</p>${fjern}</div></details>`
  }

  // Stor skjerm: alt på én linje. «Sendes» og «Hentes» som to valg, så Sted og Kart, Kategori, Blomst og Farge.
  const filtre = (alle, t) => {
    const gr = grupper(alle, t)
    if (alle.length < 2 || gr.every((x) => x.skjult)) return ""
    const sending = gr.find((x) => x.g === "sending")
    const deler = []
    if (!sending.skjult) deler.push(`<div class="fgruppe g-sending" role="group" aria-label="Sending">${sending.valg.map((v) => valgKnapp(t, "sending", v)).join("")}${OPP}</div>`)
    const stedliste = nedtrekk(gr, t, LISTER[0])
    if (stedliste) deler.push(`<div class="fgruppe g-sted">${stedliste}<button type="button" class="valg kartknapp" data-nokkel="kart" aria-haspopup="dialog">${IKON.kart}Kart</button></div>`)
    for (const l of LISTER.slice(1)) deler.push(nedtrekk(gr, t, l))
    return `<div class="filtre" role="group" aria-label="Filtre">${deler.filter(Boolean).join("")}</div>`
  }

  // De valgte filtrene som piller med kryss, når noe er valgt. Antallet treff står først.
  const valgte = (alle, liste, t) => {
    if (!antallValgt(t)) return ""
    const gr = grupper(alle, t)
    const piller = gr.flatMap((x) => x.valg.filter((v) => v.valgt).map((v) => `<a class="valgt" href="${adresse(veksle(t, x.g, v.id))}" data-nokkel="fjern:${x.g}:${v.id}" aria-label="Fjern ${esc(v.navn)}">${v.hex ? `<i class="prikk" style="--f: ${v.hex}" aria-hidden="true"></i>` : x.g === "sending" ? IKON[v.id] : ""}${esc(v.navn)}<i class="kryss" aria-hidden="true"></i></a>`))
    return `<p class="treffantall">${liste.length} av ${flertall(alle.length, "dropp", "dropp")}</p>${piller.join("")}<a class="fjern" href="${adresse(utenFiltre(t))}" data-nokkel="fjern">Fjern alle</a>`
  }

  // Arket på mobil: de samme gruppene i samme rekkefølge, som piller. «Vis på kart» under stedene.
  const arkInnhold = (alle, t) => {
    const gr = grupper(alle, t).filter((x) => !x.skjult)
    return gr.map((x) => `<div class="agruppe" role="group" aria-labelledby="a-${x.g}"><p class="atittel" id="a-${x.g}">${x.tittel}${x.opp ? ` ${OPP}` : ""}</p><div class="avalg">${x.valg.map((v) => valgKnapp(t, x.g, v)).join("")}</div>${x.g === "sted" ? `<button type="button" class="valg kartknapp" data-nokkel="kart-ark" aria-haspopup="dialog">${IKON.kart}Vis på kart</button>` : ""}</div>`).join("")
  }

  // ============ KARTET: stedene med droppene som passer de andre filtrene. Et sted kan velges som filter.
  const kartSteder = (alle, t) => {
    const navn = stedNavn(alle)
    const kandidater = alle.filter((d) => passer(d, t, "sted"))
    return Object.entries(navn).sort((a, b) => a[1].localeCompare(b[1], "nb")).map(([id, n]) => {
      const dropp = kandidater.filter((d) => verdier(d, "sted").includes(id))
      const [lat, lon] = D.STEDER[n]
      return { id, navn: n, lat, lon, dropp, valgt: t.sted.includes(id) }
    })
  }
  // Listen ved siden av kartet gjør det samme som kartet: hvert sted med droppene og en knapp som velger stedet.
  const kartListe = (alle, t, aktiv) => kartSteder(alle, t).map((s) => {
    const apen = s.id === aktiv
    const velg = s.dropp.length || s.valgt
      ? `<a class="knapp ${s.valgt ? "" : "lett "}stedvalg" href="${adresse(veksle(t, "sted", s.id))}" data-nokkel="kartsted:${s.id}" aria-pressed="${s.valgt}">${s.valgt ? `Valgt: ${esc(s.navn)}` : `Velg ${esc(s.navn)}`}</a>`
      : ""
    return `<li class="kartsted${apen ? " apen" : ""}${s.valgt ? " er-valgt" : ""}${s.dropp.length ? "" : " tom"}" data-sted="${s.id}"><button type="button" class="stedknapp" aria-expanded="${apen}" data-nokkel="vis:${s.id}"><span class="stednavn">${esc(s.navn)}</span><small>${flertall(s.dropp.length, "dropp", "dropp")}</small></button>${apen ? `<div class="stedinn"><ul>${s.dropp.map((d) => `<li>${esc(d.navn)} <small>${esc(D.lapp(d))}</small></li>`).join("")}</ul>${velg}</div>` : ""}</li>`
  }).join("")

  // ============ DROPPENE
  // Leveringen og måneden på én linje, så ordet står én gang: «Sendes i posten · april 2027», «Hentes i Klepp · mai 2027»
  // og «Sendes eller hentes i Klepp · mai 2027». Stedet hører til hentingen. ekstra (◇) står inne i teksten, så den ikke henger alene.
  const levering = (d, ekstra = "") => {
    const sted = esc(D.BONDER[d.bonder[0]].sted)
    const mnd = esc(d.sendes.toLowerCase())
    if (d.levering === "begge") return `<span class="likoner">${IKON.post}${IKON.henting}</span><span><b>Sendes eller hentes i ${sted}</b> · ${mnd}${ekstra}</span>`
    if (d.levering === "post") return `${IKON.post}<span><b>Sendes i posten</b> · ${mnd}${ekstra}</span>`
    return `${IKON.henting}<span><b>Hentes i ${sted}</b> · ${mnd}${ekstra}</span>`
  }

  const portretter = (d, liten = false) => `<span class="dportretter">${d.bonder.map((k) => {
    const b = D.BONDER[k]
    const stil = b.fokus ? ` style="object-position: ${b.fokus}; transform: scale(${b.zoom}); transform-origin: ${b.fokus}"` : ""
    return `<span class="dportrett${liten ? " liten" : ""}">${b.bilde ? `<img src="${b.bilde}" alt="" loading="lazy"${stil}>` : `<span aria-hidden="true">${b.merke.charAt(0)}</span>`}</span>`
  }).join("")}</span>`
  const bondelinje = (d) => {
    const merker = d.bonder.map((k) => `${esc(D.BONDER[k].merke)}${D.BONDER[k].opp ? ` ${OPP}` : ""}`)
    const steder = [...new Set(d.bonder.map((k) => D.BONDER[k].sted))].join(" · ")
    return `<p class="dbonde">${portretter(d)}<span><b>${liste(merker)}</b><span class="sted">${esc(steder)}</span></span></p>`
  }

  const lappklasse = (d) => (d.fase === "sluttsalg" ? "lapp slutt" : d.status === "stengt" ? "lapp stengt" : d.status === "apent" ? "lapp hast" : "lapp")
  const knappetekst = (d) => (d.status === "stengt" ? `Følg ${D.BONDER[d.bonder[0]].merke}` : d.status === "apent" ? "Gå til droppet" : "Se hele droppet")
  const knappeklasse = (d) => (d.status === "apent" ? "knapp kortlenke" : "knapp lett kortlenke")

  // Bare sortene som har bilde, vises. Har ingen av dem bilde, står den blå tegningen av en plugg der.
  const hodeklynge = (d, hoyst = 8) => {
    const vises = d.hoder.filter((h) => h.src).slice(0, hoyst)
    if (!vises.length) return "<div class=\"ingenbilde\" aria-hidden=\"true\"><img src=\"assets/plugg/02.svg\" alt=\"\"></div>"
    const per = vises.length <= 3 ? vises.length : vises.length <= 6 ? 3 : 4
    return `<ul class="sorthoder" style="--per: ${per}" aria-hidden="true">${vises.map((h) => `<li><img src="${h.src}" alt="" loading="lazy"></li>`).join("")}</ul>`
  }
  const sortnavn = (d) => {
    const navn = d.hoder.map((h) => h.navn)
    return navn.length <= 4 ? liste(navn) : `${navn.slice(0, 4).join(", ")} og ${navn.length - 4} til`
  }
  const nar = (d) => {
    if (d.status === "stengt") return "Bonden pakker nå"
    if (d.fase === "sluttsalg") return `Fristen er ute. Det som er igjen, selges til ${d.stenger}. Bindende bestilling`
    if (d.status === "apent") return `Bestill innen ${D.dato(d.frist)}`
    return d.apner ? `Åpner ${D.dato(d.apner)}` : "Datoen er ikke satt"
  }

  // Hodene i én vannrett rad fra venstre tekstkant, med «+N» sist når ikke alle får plass. Hvor mange som får plass,
  // avhenger av bredden på kortet: TRINN er antall hoder før «+N» på et bredt, middels og smalt kort (dropp-ny.css velger
  // trinnet med en container query). Er det bare ett hode for mye, står det hodet i stedet for «+1».
  // Sorter uten bilde av hodet står som en rund lapp med den blå tegningen av en knopp.
  const TRINN = [6, 5, 4]
  const hoderekke = (d) => {
    const n = d.hoder.length
    const vis = TRINN.map((k) => (n <= k + 1 ? n : k))
    const hoder = d.hoder.slice(0, vis[0]).map((h, i) => {
      const skjul = vis.map((v, t) => (i >= v ? `s${t}` : "")).filter(Boolean).join(" ")
      const innhold = h.src ? `<img src="${h.src}" alt="" loading="lazy">` : "<img src=\"assets/tegninger/knopp.svg\" alt=\"\" loading=\"lazy\">"
      return `<li class="${[h.src ? "" : "utenbilde", skjul].filter(Boolean).join(" ")}" style="--j: ${i}">${innhold}</li>`
    })
    const pluss = vis.map((v, t) => (n > v ? `<li class="flere p${t}">+${n - v}</li>` : "")).join("")
    return `<ul class="hoderekke" aria-hidden="true">${hoder.join("")}${pluss}</ul>`
  }

  // Baksiden (?hover=flipp): alle sortene med hodet og navnet, høyst 16, og fristen. Knappen står utenfor vendingen, så den
  // står på samme sted på begge sider. Baksiden leses av skjermleser bare når den kan vises (dropp-ny.css).
  const BAKSIDE_HOYST = 16
  const bakside = (d) => {
    const n = d.hoder.length
    const vis = n > BAKSIDE_HOYST ? d.hoder.slice(0, BAKSIDE_HOYST - 1) : d.hoder
    const rader = vis.map((h) => `<li>${h.src ? `<img src="${h.src}" alt="" loading="lazy">` : "<img class=\"ub\" src=\"assets/tegninger/knopp.svg\" alt=\"\" loading=\"lazy\">"}<span>${esc(h.navn)}</span></li>`).join("")
    return `<div class="bakside"><p class="baktittel">Sortene <small>${n}</small></p><ul class="sortliste">${rader}</ul>${n > vis.length ? `<p class="flere-sorter">og ${n - vis.length} til på droppsiden</p>` : ""}<p class="bakfrist">${esc(nar(d))}</p></div>`
  }

  // Kortet. Stor skjerm: navnet, omtalen, sendingen, antall sorter, bonden og hodene i én rad. Pekeren over kortet
  // (?hover=rolig|flipp|tekst): bare bevegelse (standard), kortet snur og viser alle sortene, eller boksen med sortene og
  // fristen fra før. Mobil: samme markering som en lav rad (dropp-ny.css).
  // Bildet (?kortbilde=halv|hel|felt): toppbildet til droppet, som toner over i fargen regnet ut fra bildet (--kortfarge,
  // kortfarger.py). Uten toppbilde: flaten i droppets to første farger med den blå tegningen av blomsten, og kortfargen
  // regnet ut fra droppets første farge med samme regel i CSS. Bryterne står på <html> (dropp-ny.css).
  // .vender og .forside er display: contents, unntatt når kortet kan snus.
  const TEGNINGER = { skabiosa: "skabiosa", kosmos: "kosmos", revebjelle: "revebjelle", kornblomst: "knopp" }
  const kort = (d, i, forst = false) => {
    const id = `k-${d.id}`
    const farger = d.farger.filter((x) => x !== "hvit").map((x) => D.FARGER.find((f) => f[0] === x)?.[2]).filter(Boolean)
    const tone = farger[0] ?? "#F3E3D3"
    const tone2 = farger[1] ?? tone
    const tegning = TEGNINGER[d.slekter.find((s) => TEGNINGER[s])] ?? "blad-1"
    const bilde = d.topp
      ? `<span class="kortbilde" aria-hidden="true"><img src="${d.topp}" alt="" loading="lazy"></span>`
      : `<span class="kortbilde tegnet" aria-hidden="true"><img src="assets/tegninger/${tegning}.svg" alt="" loading="lazy"></span>`
    return `<li class="kortpost${forst ? " forst" : ""}" style="--i: ${i}"><article class="dkort${d.status === "stengt" ? " stengt" : ""}${d.topp ? " har-bilde" : ""}" style="--tone: ${tone}; --tone2: ${tone2}${d.farge ? `; --kortfarge: ${d.farge}` : ""}"><div class="vender"><div class="forside">${bilde}
  <div class="kortlinje"><h3 id="${id}">${esc(d.navn)}</h3><span class="${lappklasse(d)}">${esc(D.lapp(d))}${d.status === "stengt" ? ` ${OPP}` : ""}</span></div>
  <p class="kortingress">${esc(d.ingress)}</p>
  <p class="sending">${levering(d, ` ${OPP}`)}</p>
  <p class="droppom"><b>${flertall(d.hoder.length, "sort", "sorter")}</b>${d.fase === "sluttsalg" ? " · <span class=\"bindende\">Bindende bestilling</span>" : ""}</p>
  ${bondelinje(d)}
  <div class="klynge">${hodeklynge(d)}${hoderekke(d)}<div class="mer"><p class="sortene"><b>Sortene:</b> ${esc(sortnavn(d))}</p><p class="frist">${esc(nar(d))}</p></div></div>
  </div>${bakside(d)}</div>
  <div class="droppfot"><a class="${knappeklasse(d)}" href="#" aria-describedby="${id}"><span class="ktekst">${esc(knappetekst(d))}</span></a></div>
</article></li>`
  }

  // Statusen øverst i vinduet: om droppet er åpent og hvor lenge, med de samme ordene som lappene på kortene.
  // Åpent: «Åpent nå · 34 dager igjen | Bestill innen 31. januar». Sluttsalg: «Sluttsalg, 2 dager igjen | Selges til 30. desember.
  // Bindende bestilling». Kommer: «Åpner om 12 dager | 9. januar».
  const vstatus = (d) => {
    if (d.fase === "sluttsalg") {
      return `<p class="vstatus v-slutt"><span class="vhoved">${esc(D.lapp(d))}</span><span class="vmer">Selges til ${esc(d.stenger)} · bindende bestilling</span></p>`
    }
    if (d.status === "apent") {
      return `<p class="vstatus v-apent"><span class="vhoved">Åpent nå · ${esc(D.lapp(d))}</span><span class="vmer">Bestill innen ${esc(D.dato(d.frist))}</span></p>`
    }
    return `<p class="vstatus v-kommer"><span class="vhoved">${esc(D.lapp(d))}</span>${d.apner ? `<span class="vmer">${esc(D.dato(d.apner))} · Planlegg brettet før det åpner</span>` : ""}</p>`
  }

  // Hodene i vinduet finnes i to former, og ?hoder=av|rad|klynge velger hvilken som vises (dropp-ny.css):
  // klyngen oppå bildet, eller en lav rad på en hvit flate langs nedre kant. Uten toppbilde står alltid klyngen.
  const hoderad = (d) => {
    const vises = d.hoder.filter((h) => h.src).slice(0, 8)
    const flere = d.hoder.length - vises.length
    return `<ul class="hoderad" aria-hidden="true">${vises.map((h) => `<li><img src="${h.src}" alt="" loading="lazy"></li>`).join("")}${flere > 0 ? `<li class="flere">+${flere}</li>` : ""}</ul>`
  }

  // Droppet som haster mest, stort med toppbildet. Bare på stor skjerm. På mobil står det som første rad.
  const vindu = (d, t) => {
    const id = `v-${d.id}`
    return `<article class="vindu${d.topp ? "" : " uten-bilde"}" aria-labelledby="${id}"${d.farge ? ` style="--toppfarge: ${d.farge}"` : ""}>
  ${d.topp ? `<span class="vinduramme" aria-hidden="true"><img class="vindubilde" src="${d.topp}" alt="" width="1672" height="941"></span>` : ""}
  <div class="vinduinn">
    ${vstatus(d)}
    ${bondelinje(d)}
    <h2 id="${id}"${d.navn.length > 10 ? " class=\"langt\"" : ""}>${esc(d.navn)}</h2>
    <p class="ingress">${esc(d.ingress)}</p>
    <p class="sending">${levering(d, ` ${OPP} <span class="antsort">· ${flertall(d.hoder.length, "sort", "sorter")}</span>`)}</p>
    <a class="${d.status === "apent" ? "knapp stor" : "knapp stor lett"} kortlenke" href="#" aria-describedby="${id}">${esc(knappetekst(d))}</a>
  </div>
  ${hodeklynge(d)}
  ${d.topp ? hoderad(d) : ""}
  ${d.ki ? "<span class=\"ki\">Bildet er laget med KI</span>" : d.toppOpp ? `<span class="ki">Lånt bilde ${OPP}</span>` : ""}
</article>`
  }

  // Listene under vinduet, hver med en overskrift og antallet: de åpne som kort, tre i bredden; de som kommer som lave,
  // lysere rader, så de ikke kan forveksles med noe man kan bestille nå; og de som nettopp har stengt.
  // Det første droppet står i vinduet på stor skjerm og som første rad på mobil, og telles med i «Åpne nå».
  const lister = (liste) => {
    const deler = [
      ["apne", "Åpne nå", liste.filter((d) => d.status === "apent")],
      ["kommer", "Kommer", liste.filter((d) => d.status === "kommer")],
      ["stengt", "Nettopp stengt", liste.filter((d) => d.status === "stengt")],
    ]
    let i = 0
    return deler.filter(([, , l]) => l.length).map(([k, tittel, l]) => {
      const barForst = l.length === 1 && l[0] === liste[0]
      // Tallet teller det som står under overskriften. På stor skjerm står det første droppet i toppen, så det telles ikke der.
      // På mobil er det første droppet den første raden, og da telles det med.
      const under = l.filter((d) => d !== liste[0]).length
      const tall = under === l.length
        ? `<small>${flertall(l.length, "dropp", "dropp")}</small>`
        : `<small class="bare-stor">${flertall(under, "dropp", "dropp")}</small><small class="bare-mobil">${flertall(l.length, "dropp", "dropp")}</small>`
      return `<section class="del d-${k}${barForst ? " bare-forst" : ""}" aria-labelledby="h-${k}"><h2 class="delskille" id="h-${k}">${tittel}${k === "stengt" ? ` ${OPP}` : ""} ${tall}</h2><ul class="kortliste${k === "apne" ? "" : " radliste"}">${l.map((d) => kort(d, i++, d === liste[0])).join("\n")}</ul></section>`
    }).join("\n")
  }

  // Tomt etter filtrering: hva som ble valgt, og hvor mange treff man får ved å ta bort ett av valgene.
  const tomtResultat = (alle, t) => {
    const gr = grupper(alle, t)
    const valgte = gr.flatMap((x) => x.valg.filter((v) => v.valgt).map((v) => ({ g: x.g, ...v })))
    const forslag = valgte.map((v) => {
      const uten = veksle(t, v.g, v.id)
      const n = treff(alle, uten).length
      return n ? `<li><a class="valg" href="${adresse(uten)}" data-nokkel="uten:${v.g}:${v.id}">Uten ${esc(v.g === "sted" ? v.navn : v.navn.toLowerCase())}<small>${n}<span class="skjult"> dropp</span></small></a></li>` : ""
    }).join("")
    // Som i plantebiblioteket (runde 18): ingen tegning, midtstilt i området der droppene ellers står.
    return `<div class="tomt-resultat"><h2>Ingen dropp passer.</h2>${forslag ? `<p>Ta bort ett av valgene:</p><ul>${forslag}</ul>` : ""}<p><a class="fjern" href="${adresse(utenFiltre(t))}" data-nokkel="fjern">Fjern alle</a></p></div>`
  }


  // Ingen dropp i det hele tatt: e-postfeltet og bøndene man kan følge, med de blå tegningene.
  const ingen = () => `<article class="vindu tomt" aria-labelledby="tom-tittel">
  <div class="tegninger" aria-hidden="true">
    <img src="assets/tegninger/kosmos.svg" alt="" style="right: 34%; top: 6%; width: 40%">
    <img src="assets/tegninger/skabiosa.svg" alt="" style="right: 6%; top: 34%; width: 34%">
    <img src="assets/tegninger/knopp.svg" alt="" style="right: 44%; top: 56%; width: 22%">
  </div>
  <div class="vinduinn">
    <h2 id="tom-tittel">Ingen åpne dropp nå</h2>
    <p class="ingress">Bøndene legger ut dropp før sesongen. Skriv e-postadressen din, så sier vi fra når det første åpner.</p>
    <form class="epost" action="#" onsubmit="return false"><label class="skjult" for="epost">E-postadresse</label><input id="epost" type="email" placeholder="E-postadressen din" autocomplete="email"><button class="knapp" type="submit">Si fra til meg</button></form>
    <p class="folgtittel">Eller følg en bonde, og få e-post når hun åpner et dropp:</p>
    <ul class="folgliste">${["byen", "vase"].map((k) => {
      const b = D.BONDER[k]
      return `<li><span class="dportrett">${b.bilde ? `<img src="${b.bilde}" alt="" style="object-position: ${b.fokus}; transform: scale(${b.zoom}); transform-origin: ${b.fokus}">` : `<span aria-hidden="true">${b.merke.charAt(0)}</span>`}</span><span><b>${b.merke}</b>${b.sted}</span><a class="knapp lett" href="#">Følg</a></li>`
    }).join("")}</ul>
  </div>
</article>`

  // ============ HELE INNHOLDET
  // Linjen øverst. ?tittel=av: ingen synlig overskrift. h1 står for skjermlesere, og antallet meldes i statusfeltet når
  // noe er valgt. Lenken til pluggene står til høyre på filterlinjen. ?tittel=over: «Alle dropp · 5 dropp · 3 åpne nå» i en
  // lav linje over filtrene, med lenken til høyre i den. Under filtrene: de valgte filtrene, bare når noe er valgt.
  const linje = (alle, liste, t) => {
    const valgt = antallValgt(t)
    const apne = alle.filter((d) => d.status === "apent").length
    // Med den flytende knappen står lenken likevel i linjen på mobil, der knappen ville vært ett lag for mye nederst.
    const hjelp = `<a class="pil hjelpelenke${t.hjelp === "flytende" ? " bare-mobil" : ""}" href="#plugg">Hva er en plugg?</a>`
    const filtrert = `${liste.length} av ${flertall(alle.length, "dropp", "dropp")}`
    const topp = t.tittel === "over"
      ? `<div class="tittellinje"><h1>Alle dropp</h1><p class="tall" id="tall" role="status">${!alle.length ? "Ingen åpne nå" : valgt ? filtrert : `${flertall(alle.length, "dropp", "dropp")} · ${apne ? `${apne} ${apne === 1 ? "åpent" : "åpne"}` : "ingen åpne"} nå`}</p>${hjelp}</div>`
      : `<h1 class="skjult">Alle dropp</h1><p class="skjult" id="tall" role="status">${valgt ? filtrert : ""}</p>`
    return `${topp}
<div class="filterrad">${filtre(alle, t)}${t.tittel === "av" ? hjelp : ""}</div>
<div class="valgte" id="valgte">${valgte(alle, liste, t)}</div>`
  }

  const innhold = (alle, liste, t) => {
    if (!alle.length) return ingen()
    if (!liste.length) return tomtResultat(alle, t)
    // Bare ett dropp: en smal linje med e-postfeltet under, så siden ikke slutter brått.
    const neste = alle.length === 1
      ? "<div class=\"neste\"><p><b>Flere dropp kommer.</b> Få e-post når neste åpner.</p><form class=\"epost\" action=\"#\" onsubmit=\"return false\"><label class=\"skjult\" for=\"epost-neste\">E-postadresse</label><input id=\"epost-neste\" type=\"email\" placeholder=\"E-postadressen din\" autocomplete=\"email\"><button class=\"knapp\" type=\"submit\">Si fra til meg</button></form></div>"
      : ""
    // ?bilde=uten: det første droppet uten toppbilde, for å se hva hodene gjør da.
    const forst = t.bilde === "uten" ? { ...liste[0], topp: null, ki: false, toppOpp: false } : liste[0]
    return `${vindu(forst, t)}\n${lister(liste)}\n${neste}`
  }

  const mobillinje = (alle, liste, t) => {
    const gr = grupper(alle, t)
    if (alle.length < 2 || gr.every((x) => x.skjult)) return ""
    const n = antallValgt(t)
    return `<button type="button" class="filterknapp" aria-controls="ark" aria-expanded="false" data-nokkel="ark"><i class="grep" aria-hidden="true"></i><span>Filtre${n ? ` · ${n} valgt` : ""}</span></button><span class="mtall">${flertall(liste.length, "dropp", "dropp")}</span>`
  }

  const arkFot = (alle, liste, t) => `<a class="fjern" href="${adresse(utenFiltre(t))}" data-nokkel="fjern">Fjern alle</a><button type="button" class="knapp vis" data-nokkel="vis">Vis ${flertall(liste.length, "dropp", "dropp")}</button>`

  // Styringen nederst. Ikke en del av forslaget.
  const styring = (t) => {
    const rad = (tittel, nokkel, valg) => `<div class="rad"><span>${tittel}</span>${valg.map(([v, navn]) => {
      const ny = { ...t, [nokkel]: v }
      if (nokkel === "tilstand") Object.assign(ny, utenFiltre(ny))
      return `<a href="${adresse(ny)}" data-styr${t[nokkel] === v ? " aria-current=\"true\"" : ""}>${navn}</a>`
    }).join("")}</div>`
    return `${rad("Tilstand", "tilstand", [["flere", "Flere åpne"], ["ett", "Ett åpent"], ["ingen", "Ingen dropp"], ["sluttsalg", "Sluttsalg og stengt"], ["kommer", "Ingen åpne, neste kommer"], ["tomt", "Tomt etter filtre"]])}
${rad("Antall", "antall", [[5, "5 dropp"], [20, "20 dropp"]])}
${rad("Åpne under toppen", "apne", [[0, "Som tilstanden"], [2, "2"], [3, "3"], [4, "4"], [7, "7"]])}
${rad("Overskriften", "tittel", [["av", "Av"], ["over", "Over filtrene"]])}
${rad("Bilde i kortene", "kortbilde", [["halv", "Halv, toner i fargen"], ["hel", "Hel, fargen nedenfra"], ["felt", "Felt øverst (forrige)"], ["av", "Av"]])}
${rad("Pekeren over kortet", "hover", [["rolig", "Bare bevegelse"], ["flipp", "Kortet snur"], ["tekst", "Boksen med sortene (før)"]])}
${rad("Sorter i et kort", "sorter", [[0, "Som dataene"], [30, "30 i det første kortet"]])}
${rad("Toppen til venstre", "toppfarge", [["lys", "Lys flate"], ["bilde", "Bildets farge"]])}
${rad("«Kommer»-radene", "radfarge", [["av", "Uten farge"], ["pa", "Svak tone"]])}
${rad("Toppen", "topp", [["stor", "Stor (runde 15)"], ["middels", "Middels"], ["lav", "Lav"]])}
${rad("Hodene i toppen", "hoder", [["av", "Av"], ["rad", "Rad"], ["klynge", "Klynge (som før)"]])}
${rad("Toppbildet", "bilde", [["med", "Med"], ["uten", "Uten"]])}
${rad("«Laget med KI»", "ki", [["skjul", "Skjult"], ["vis", "Vist"]])}
${rad("Vei til pluggene", "hjelp", [["flytende", "Flytende knapp"], ["lenke", "Lenke i linjen"]])}
${rad("Informasjonskapsler", "kapsel", [[false, "Svart"], [true, "Spørsmålet vises"]])}
${rad("Bevegelse", "rolig", [[false, "Vanlig"], [true, "Rolig"]])}`
  }

  globalThis.DROPPMAL = { OPP, lesAdresse, adresse, grupper, treff, linje, innhold, mobillinje, arkInnhold, arkFot, styring, antallValgt, flertall, kartSteder, kartListe }
})()

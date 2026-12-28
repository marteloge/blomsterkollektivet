// RUNDE 17: markeringen i «Alle dropp» (dropp-ny.html). Rene funksjoner fra tilstand til HTML.
// Brukes av dropp-ny.js i nettleseren og av dropp-ny-lag.js, som skriver standardtilstanden inn i siden så den virker uten skript.
// Tilstanden står i adressen: ?tilstand=flere|ett|ingen|sluttsalg|kommer|tomt &antall=5|20 &topp=stor|middels|lav &hjelp=lenke|flytende
// &hoder=av|rad|klynge &ki=skjul|vis &bilde=uten &kapsel=1 &rolig=1, og filtrene &sending=post,henting &sted=stavanger &type=staude &farge=rosa,hvit.

(() => {
  const D = globalThis.DROPPDATA
  const OPP = "<span class=\"opp\" title=\"Oppdiktet i skissen: finnes ikke på droppet i dag\">◇</span>"

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  const slug = (s) => s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-")
  const liste = (ord) => (ord.length < 2 ? ord.join("") : `${ord.slice(0, -1).join(", ")} og ${ord.at(-1)}`)
  const flertall = (n, en, flere) => `${n} ${n === 1 ? en : flere}`

  // ============ ADRESSEN
  const TILSTANDER = ["flere", "ett", "ingen", "sluttsalg", "kommer", "tomt"]
  const GRUPPER = ["sending", "sted", "type", "farge"]
  const STANDARD = { tilstand: "flere", antall: 5, topp: "middels", hjelp: "lenke", hoder: "rad", ki: "skjul" }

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
    if (t.topp !== STANDARD.topp) p.set("topp", t.topp)
    if (t.hjelp !== STANDARD.hjelp) p.set("hjelp", t.hjelp)
    if (t.hoder !== STANDARD.hoder) p.set("hoder", t.hoder)
    if (t.ki !== STANDARD.ki) p.set("ki", t.ki)
    if (t.bilde === "uten") p.set("bilde", "uten")
    if (t.kapsel) p.set("kapsel", "1")
    if (t.rolig) p.set("rolig", "1")
    for (const g of GRUPPER) if (t[g].length) p.set(g, t[g].join(","))
    const s = p.toString().replace(/%2C/g, ",")
    return s ? `?${s}` : "?"
  }

  // ============ FILTRENE
  // Hvilke verdier et dropp har i hver gruppe.
  const verdier = (d, g) => {
    // Et dropp som kan både sendes og hentes, har begge verdiene og treffer begge valgene.
    if (g === "sending") return d.levering === "begge" ? ["post", "henting"] : [d.levering]
    if (g === "sted") return [...new Set(d.bonder.map((b) => slug(D.BONDER[b].sted)))]
    if (g === "type") return [d.type]
    return [...new Set(d.hoder.flatMap((h) => h.farger))]
  }
  const passer = (d, t, utenom) => GRUPPER.every((g) => g === utenom || !t[g].length || verdier(d, g).some((v) => t[g].includes(v)))
  const treff = (alle, t) => alle.filter((d) => passer(d, t))

  const stedNavn = (alle) => {
    const navn = {}
    for (const d of alle) for (const b of d.bonder) navn[slug(D.BONDER[b].sted)] = D.BONDER[b].sted
    return navn
  }

  // Gruppene med valg og antall treff på hvert valg. Antallet er treffene med de andre gruppenes valg, så det sier
  // hva man får om man velger det. En gruppe med bare én verdi blant droppene skjules: den kan ikke skille noe.
  const grupper = (alle, t) => {
    const steder = stedNavn(alle)
    const alternativer = {
      sending: D.SENDING,
      sted: Object.entries(steder).sort((a, b) => a[1].localeCompare(b[1], "nb")),
      type: D.TYPER,
      farge: D.FARGER.map(([id, navn]) => [id, navn]),
    }
    return GRUPPER.map((g) => {
      const finnes = new Set(alle.flatMap((d) => verdier(d, g)))
      const valg = alternativer[g]
        .filter(([id]) => finnes.has(id) || t[g].includes(id))
        .map(([id, navn]) => ({
          id, navn,
          antall: alle.filter((d) => passer(d, t, g) && verdier(d, g).includes(id)).length,
          valgt: t[g].includes(id),
          hex: g === "farge" ? D.FARGER.find((f) => f[0] === id)?.[2] : null,
        }))
      return { g, tittel: { sending: "Sending", sted: "Sted", type: "Type", farge: "Farge" }[g], valg, skjult: finnes.size < 2, opp: g === "sending" || g === "type" }
    })
  }

  const veksle = (t, g, id) => ({ ...t, [g]: t[g].includes(id) ? t[g].filter((x) => x !== id) : [...t[g], id] })
  const antallValgt = (t) => GRUPPER.reduce((n, g) => n + t[g].length, 0)

  const IKON = {
    post: "<svg class=\"ikon\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M3 6.5h14v9H3z M3 6.5l7 5 7-5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></svg>",
    henting: "<svg class=\"ikon\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M10 18s-5.5-5.2-5.5-9.2a5.5 5.5 0 0 1 11 0C15.5 12.8 10 18 10 18z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><circle cx=\"10\" cy=\"8.6\" r=\"2\" fill=\"currentColor\"/></svg>",
  }

  const valgKnapp = (t, g, v) => {
    const prikk = v.hex ? `<i class="prikk" style="--f: ${v.hex}" aria-hidden="true"></i>` : g === "sending" ? IKON[v.id] : ""
    const av = !v.valgt && v.antall === 0
    const innhold = `${prikk}<span class="vnavn">${esc(v.navn)}</span><small>${v.antall}<span class="skjult"> dropp</span></small>`
    return av
      ? `<span class="valg av" role="link" aria-disabled="true" data-nokkel="${g}:${v.id}">${innhold}</span>`
      : `<a class="valg" href="${adresse(veksle(t, g, v.id))}" data-nokkel="${g}:${v.id}"${v.valgt ? " aria-current=\"true\"" : ""}>${innhold}</a>`
  }

  // Stor skjerm: alt på én linje. Sending står alltid først som to valg. Sted står som valg når det er høyst fire
  // steder, ellers som en nedtrekksliste. Type og farge er nedtrekkslister.
  const filtre = (alle, t) => {
    const gr = grupper(alle, t)
    if (alle.length < 2 || gr.every((x) => x.skjult)) return ""
    const deler = gr.filter((x) => !x.skjult).map((x) => {
      const inline = x.g === "sending" || (x.g === "sted" && x.valg.length <= 4)
      const valg = x.valg.map((v) => valgKnapp(t, x.g, v)).join("")
      if (inline) {
        return `<div class="fgruppe g-${x.g}" role="group" aria-label="${x.tittel}">${x.g === "sted" ? `<span class="ftittel" aria-hidden="true">${IKON.henting}</span>` : ""}${valg}${x.opp ? OPP : ""}</div>`
      }
      const n = t[x.g].length
      return `<details class="nedtrekk g-${x.g}" data-gruppe="${x.g}"><summary class="valg nedknapp" data-nokkel="apne:${x.g}">${x.tittel}${x.opp ? ` ${OPP}` : ""}${n ? `<b class="merke">${n}</b>` : ""}<i class="vinkel" aria-hidden="true"></i></summary><div class="pop" role="group" aria-label="${x.tittel}">${valg}</div></details>`
    })
    return `<div class="filtre" role="group" aria-label="Filtre">${deler.join("")}</div>`
  }

  // Arket på mobil: de samme gruppene under hverandre. Sending og sted først.
  const arkInnhold = (alle, t) => {
    const gr = grupper(alle, t).filter((x) => !x.skjult)
    return gr.map((x) => `<div class="agruppe" role="group" aria-labelledby="a-${x.g}"><p class="atittel" id="a-${x.g}">${x.tittel}${x.opp ? ` ${OPP}` : ""}</p><div class="avalg">${x.valg.map((v) => valgKnapp(t, x.g, v)).join("")}</div></div>`).join("")
  }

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

  const hodeklynge = (d, hoyst = 8) => {
    const vises = d.hoder.slice(0, hoyst)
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

  // Kortet. Stor skjerm: kortet fra i dag med sending, antall sorter og «mer» som kommer fram over hodene når pekeren
  // står på kortet eller knappen har fokus. Mobil: samme markering som en lav rad (dropp-ny.css).
  const kort = (d, i, forst = false) => {
    const id = `k-${d.id}`
    return `<li class="kortpost${forst ? " forst" : ""}" style="--i: ${i}"><article class="dkort${d.status === "stengt" ? " stengt" : ""}">
  <div class="kortlinje"><h3 id="${id}">${esc(d.navn)}</h3><span class="${lappklasse(d)}">${esc(D.lapp(d))}${d.status === "stengt" ? ` ${OPP}` : ""}</span></div>
  <p class="sending">${levering(d, ` ${OPP}`)}</p>
  <p class="droppom"><b>${flertall(d.hoder.length, "sort", "sorter")}</b>${d.fase === "sluttsalg" ? " · <span class=\"bindende\">Bindende bestilling</span>" : ""}</p>
  ${bondelinje(d)}
  <div class="klynge">${hodeklynge(d)}<div class="mer"><p class="ingress">${esc(d.ingress)}</p><p class="sortene"><b>Sortene:</b> ${esc(sortnavn(d))}</p><p class="frist">${esc(nar(d))}</p></div></div>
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
    const vises = d.hoder.slice(0, 8)
    const flere = d.hoder.length - vises.length
    return `<ul class="hoderad" aria-hidden="true">${vises.map((h) => `<li><img src="${h.src}" alt="" loading="lazy"></li>`).join("")}${flere > 0 ? `<li class="flere">+${flere}</li>` : ""}</ul>`
  }

  // Droppet som haster mest, stort med toppbildet. Bare på stor skjerm. På mobil står det som første rad.
  const vindu = (d, t) => {
    const id = `v-${d.id}`
    return `<article class="vindu${d.topp ? "" : " uten-bilde"}" aria-labelledby="${id}">
  ${d.topp ? `<img class="vindubilde" src="${d.topp}" alt="" width="1672" height="941">` : ""}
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

  // Listene under vinduet. Med høyst åtte dropp står alle i én liste, så fem dropp fyller én rad på stor skjerm
  // (lappen sier om det er åpent eller kommer). Med flere er de delt i åpne, som kommer og som har stengt, med en liten overskrift.
  const lister = (liste) => {
    if (liste.length <= 8) {
      const barForst = liste.length === 1
      return `<section class="del d-alle${barForst ? " bare-forst" : ""}" aria-label="Droppene"><ul class="kortliste">${liste.map((d, i) => kort(d, i, i === 0)).join("\n")}</ul></section>`
    }
    const deler = [
      ["apne", "Åpne nå", liste.filter((d) => d.status === "apent")],
      ["kommer", "Kommer", liste.filter((d) => d.status === "kommer")],
      ["stengt", "Nettopp stengt", liste.filter((d) => d.status === "stengt")],
    ]
    let i = 0
    return deler.filter(([, , l]) => l.length).map(([k, tittel, l]) => {
      const barForst = l.length === 1 && l[0] === liste[0]
      const status = k === "apne" ? " s-na" : k === "kommer" ? " s-forst" : ""
      return `<section class="del d-${k}${barForst ? " bare-forst" : ""}" aria-labelledby="h-${k}"><h2 class="skille" id="h-${k}"><span class="status${status}">${tittel}</span>${k === "stengt" ? ` ${OPP}` : ""}</h2><ul class="kortliste">${l.map((d) => kort(d, i++, d === liste[0])).join("\n")}</ul></section>`
    }).join("\n")
  }

  // Tomt etter filtrering: hva som ble valgt, og hvor mange treff man får ved å ta bort ett av valgene.
  const tomtResultat = (alle, t) => {
    const gr = grupper(alle, t)
    const valgte = gr.flatMap((x) => x.valg.filter((v) => v.valgt).map((v) => ({ g: x.g, ...v })))
    const forslag = valgte.map((v) => {
      const uten = veksle(t, v.g, v.id)
      const n = treff(alle, uten).length
      return n ? `<li><a class="pil" href="${adresse(uten)}" data-nokkel="uten:${v.g}:${v.id}">Uten «${esc(v.navn)}»: ${flertall(n, "dropp", "dropp")}</a></li>` : ""
    }).join("")
    const navn = valgte.map((v) => (v.g === "sted" ? `i ${v.navn}` : `«${v.navn}»`))
    return `<div class="tomt-resultat"><img src="assets/plugg/03.svg" alt=""><div><h2>Ingen dropp med ${esc(liste(navn))}</h2><p>Prøv å ta bort ett av valgene:</p><ul>${forslag}<li><a class="pil" href="${adresse({ ...t, sending: [], sted: [], type: [], farge: [] })}" data-nokkel="fjern">Vis alle ${alle.length} dropp</a></li></ul></div></div>`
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
  const linje = (alle, liste, t) => {
    const valgt = antallValgt(t)
    const apne = alle.filter((d) => d.status === "apent").length
    const tall = !alle.length
      ? "Ingen åpne nå"
      : valgt
        ? `${liste.length} av ${flertall(alle.length, "dropp", "dropp")}`
        : `${flertall(alle.length, "dropp", "dropp")} · ${apne ? `${apne} ${apne === 1 ? "åpent" : "åpne"}` : "ingen åpne"} nå`
    const fjern = valgt ? `<a class="fjern" href="${adresse({ ...t, sending: [], sted: [], type: [], farge: [] })}" data-nokkel="fjern">Fjern alle</a>` : ""
    return `<div class="tittel"><h1>Alle dropp</h1><p class="tall" id="tall" role="status">${tall}</p>${fjern}</div>
${filtre(alle, t)}
${t.hjelp === "lenke" ? "<a class=\"pil hjelpelenke\" href=\"#plugg\">Hva er en plugg?</a>" : ""}`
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

  const arkFot = (alle, liste, t) => `<a class="fjern" href="${adresse({ ...t, sending: [], sted: [], type: [], farge: [] })}" data-nokkel="fjern">Fjern alle</a><button type="button" class="knapp vis" data-nokkel="vis">Vis ${flertall(liste.length, "dropp", "dropp")}</button>`

  // Styringen nederst. Ikke en del av forslaget.
  const styring = (t) => {
    const rad = (tittel, nokkel, valg) => `<div class="rad"><span>${tittel}</span>${valg.map(([v, navn]) => {
      const ny = { ...t, [nokkel]: v }
      if (nokkel === "tilstand") Object.assign(ny, { sending: [], sted: [], type: [], farge: [] })
      return `<a href="${adresse(ny)}" data-styr${t[nokkel] === v ? " aria-current=\"true\"" : ""}>${navn}</a>`
    }).join("")}</div>`
    return `${rad("Tilstand", "tilstand", [["flere", "Flere åpne"], ["ett", "Ett åpent"], ["ingen", "Ingen dropp"], ["sluttsalg", "Sluttsalg og stengt"], ["kommer", "Ingen åpne, neste kommer"], ["tomt", "Tomt etter filtre"]])}
${rad("Antall", "antall", [[5, "5 dropp"], [20, "20 dropp"]])}
${rad("Toppen", "topp", [["stor", "Stor (runde 15)"], ["middels", "Middels"], ["lav", "Lav"]])}
${rad("Hodene i toppen", "hoder", [["av", "Av"], ["rad", "Rad"], ["klynge", "Klynge (som før)"]])}
${rad("Toppbildet", "bilde", [["med", "Med"], ["uten", "Uten"]])}
${rad("«Laget med KI»", "ki", [["skjul", "Skjult"], ["vis", "Vist"]])}
${rad("Vei til pluggene", "hjelp", [["lenke", "Lenke i linjen"], ["flytende", "Flytende knapp"]])}
${rad("Informasjonskapsler", "kapsel", [[false, "Svart"], [true, "Spørsmålet vises"]])}
${rad("Bevegelse", "rolig", [[false, "Vanlig"], [true, "Rolig"]])}`
  }

  globalThis.DROPPMAL = { OPP, lesAdresse, adresse, grupper, treff, linje, innhold, mobillinje, arkInnhold, arkFot, styring, antallValgt, flertall }
})()

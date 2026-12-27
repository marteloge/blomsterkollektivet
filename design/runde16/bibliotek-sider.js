// RUNDE 16: slektssiden og sortssiden i de tre retningene. Rene funksjoner som i bibliotek-mal.js.
// Teksten som søkemotorer og skjermlesere trenger (omtalen, «også kalt», faktaene og droppene) står igjen under bildene.

(() => {
  const { BONDER, SERIER, SLEKT, FARGE, MANEDER } = globalThis.BIB
  const M = globalThis.BIBMAL
  const { esc, cm, kort, OPP, merker, dyrkere, folg, bilde, prikk, sortlenke, sorter, adresse, medVerdi, treff } = M

  const smuler = (r, s) => `<nav class="bredde smuler" aria-label="Du er her"><ol><li><a href="bibliotek-${r}.html">Plantebiblioteket</a></li><li>${s ? `<a href="bibliotek-${r}-slekt.html">Scabiosa</a>` : "<span aria-current=\"page\">Scabiosa</span>"}</li>${s ? `<li><span aria-current="page">${esc(s.fullt)}</span></li>` : ""}</ol></nav>`

  // Det som står om arten. Kortet ned fra i dag, men det må stå: det er dette søkemotorene leser.
  const omArten = () => `<section class="bredde omarten" aria-labelledby="om-art"><div><h2 id="om-art">Om sørgeskabiosa</h2><p>${esc(SLEKT.art.omtale)}</p><p class="dus">Også kalt ${SLEKT.art.andre.join(", ")}. Foto: Danziger.</p></div><dl class="fakta"><div><dt>Latinsk</dt><dd><i lang="la">${SLEKT.art.latinsk}</i></dd></div><div><dt>Levetid</dt><dd>Ettårig</dd></div><div><dt>Bruk</dt><dd>Snittblomst</dd></div><div><dt>Familie</dt><dd>${SLEKT.art.familie}</dd></div><div><dt>Foredler</dt><dd>Danziger</dd></div></dl></section>`

  const slektmerker = (t, alle) => `<ul class="merker"><li>${sorter(alle.length)}</li><li>Ettårig</li><li>Snittblomst</li>${t.filtre === "alle" ? `<li class="m-opp">Blomstrer jul–okt ${OPP}</li><li class="m-opp">50–90 cm ${OPP}</li>` : ""}</ul>`

  // Seriene som faner over sortene på slektssiden. Det er filteret «serie», så adressen og tilbakeknappen virker.
  const faner = (t, alle) => {
    const valgt = (t.valg.serie || [])[0]
    const fane = (href, tekst, n, på) => `<a class="fane" href="${esc(href)}"${på ? " aria-current=\"true\"" : ""} data-nokkel="fane:${tekst}">${tekst} <small>${n}</small></a>`
    return `<nav class="faner" aria-label="Seriene">${fane(adresse(M.utenGruppe(t, "serie")), "Alle", alle.length, !valgt)}${Object.keys(SERIER).map((id) => fane(adresse({ ...M.utenGruppe(t, "serie"), valg: { ...M.utenGruppe(t, "serie").valg, serie: [id] } }), SERIER[id].navn, alle.filter((s) => s.serie === id).length, valgt === id)).join("")}</nav>`
  }

  const droppliste = () => `<section class="bredde droppene" aria-labelledby="hvem"><h2 id="hvem" class="smalltittel">Dropp med scabiosa</h2><ul>${SLEKT.dropp.map((d) => `<li><a href="#">${M.ansikt(BONDER[d.bonde])}<span><b>${esc(d.navn)}</b><span>${esc(BONDER[d.bonde].merke)} · ${d.apent ? "Åpent" : "Kommer"}</span><span>${esc(d.tekst)}</span></span></a></li>`).join("")}</ul></section>`

  const naboer = (s, alle) => {
    const andre = alle.filter((x) => x.handle !== s.handle)
    return [...andre.filter((x) => x.serie === s.serie), ...andre.filter((x) => x.serie !== s.serie)].slice(0, 12)
  }

  // ============ 1. FARGEKLYNGEN
  const slekt1 = (t, alle) => `${smuler(1)}
<header class="bredde sl1"><div class="slnavn"><h1>Scabiosa</h1><p class="art">Sørgeskabiosa · <i lang="la">Scabiosa atropurpurea</i></p></div>${slektmerker(t, alle)}${folg({ fullt: "Scabiosa" })}</header>
<div class="bredde">${faner(t, alle)}</div>
<div class="bredde scene" id="scene"><div id="treff">${M.treff1(alle, t)}</div><aside class="panel" id="panel" aria-labelledby="dnavn" hidden></aside></div>
${droppliste()}
${omArten()}`

  const sort1 = (s, t, alle) => `${smuler(1, s)}
<div class="bredde s1"><div class="s1bilde">${bilde(s, "s1stilk", { stilk: true, lat: false })}${s.bilde ? `<img class="s1hode" src="${s.bilde}" alt="" width="380" height="380">` : ""}</div>
<div class="s1tekst"><p class="serie">${esc(SERIER[s.serie].navn)} · Sørgeskabiosa</p><h1>${esc(s.fullt)}</h1>${merker(s, t)}${dyrkere(s)}<div class="handling">${folg(s, true)}</div></div></div>
<section class="bredde naboer" aria-labelledby="nab"><h2 id="nab" class="smalltittel">Flere scabiosa</h2>${M.klynge(naboer(s, alle))}</section>
${omArten()}`

  // ============ 2. HYLLENE
  const slekt2 = (t, alle) => `${smuler(2)}
<header class="bredde sl2"><div class="slnavn"><h1>Scabiosa</h1><p class="art">Sørgeskabiosa · <i lang="la">Scabiosa atropurpurea</i></p></div>${slektmerker(t, alle)}${folg({ fullt: "Scabiosa" })}</header>
<div class="bredde" id="treff">${Object.keys(SERIER).map((id) => {
    const l = alle.filter((s) => s.serie === id)
    return M.hylle(`s-${id}`, SERIER[id].navn, l.length, l.slice(0, 12).map(M.kort2).join(""), l.length > 12 ? `bibliotek-2.html${adresse(medVerdi({ ...t, valg: {} }, "serie", id))}` : null, esc(SERIER[id].omtale))
  }).join("")}</div>
${droppliste()}
${omArten()}`

  const sort2 = (s, t, alle) => `${smuler(2, s)}
<div class="bredde"><div class="s2plate"><div class="s2bilder">${bilde(s, "s2stilk", { stilk: true, lat: false })}${s.bilde ? `<img class="s2hode" src="${s.bilde}" alt="" width="380" height="380">` : ""}</div><div class="s2tekst"><p class="serie">${esc(SERIER[s.serie].navn)} · Sørgeskabiosa</p><h1>${esc(s.fullt)}</h1>${merker(s, t)}</div></div></div>
<div class="bredde s2under"><section class="s2dyrk" aria-label="Hvem dyrker den">${dyrkere(s)}<div class="handling">${folg(s, true)}</div></section></div>
<div class="bredde">${M.hylle("flere", `Flere i ${esc(SERIER[s.serie].navn)}`, 0, naboer(s, alle).map(M.kort2).join(""), null)}</div>
${omArten()}`

  // ============ 3. FARGEKARTET
  const band = (alle) => `<div class="band" aria-hidden="true">${alle.filter((s) => s.bilde).slice(0, 13).map((s) => `<span style="--t:${FARGE[s.grupper[0]].hex}"><img src="${s.bilde}" alt="" width="380" height="380"></span>`).join("")}</div>`

  const slekt3 = (t, alle) => `${smuler(3)}
<header class="bredde sl3">${band(alle)}<div class="sl3kort"><h1>Scabiosa</h1><p class="art">Sørgeskabiosa · <i lang="la">Scabiosa atropurpurea</i></p>${slektmerker(t, alle)}${folg({ fullt: "Scabiosa" })}</div></header>
<div class="bredde">${faner(t, alle)}</div>
<div class="bredde"><p class="antall skjult" id="antall" role="status">${M.antallTekst(treff(alle, t).length, alle.length)}</p><div id="treff">${M.treff3(alle, t)}</div></div>
${droppliste()}
${omArten()}`

  // Faktaene som tall og korte ord i ruter. Blomstringen er en liten kalender.
  const rute = (navn, verdi, opp = false) => `<div class="rute${opp ? " r-opp" : ""}"><dt>${navn}${opp ? ` ${OPP}` : ""}</dt><dd>${verdi}</dd></div>`
  const minikalender = (s) => `<span class="minikal" aria-label="Blomstrer ${MANEDER[s.blomstring[0] - 1]} til ${MANEDER[s.blomstring[1] - 1]}">${MANEDER.map((m, i) => `<i${i + 1 >= s.blomstring[0] && i + 1 <= s.blomstring[1] ? " class=\"pa\"" : ""}></i>`).join("")}</span>${kort(s.blomstring[0])}–${kort(s.blomstring[1])}`
  const ruter = (s, t) => `<dl class="ruter">${[
    rute("Farge", `${prikk(s.grupper)} ${esc(M.stor(s.farge))}`),
    rute("Blomst", cm(s.cm)),
    rute("Levetid", "Ettårig"),
    rute("Bruk", "Snitt"),
    ...(t.filtre === "alle" ? [rute("Høyde", cm(s.hoyde), true), rute("Blomstrer", minikalender(s), true), rute("Lys", "Sol", true), rute("I vase", `${s.vaseliv[0]}–${s.vaseliv[1]} dager`, true)] : []),
    ...s.egenskaper.map((e) => rute("Blomsten er", M.stor(e))),
  ].join("")}</dl>`

  const sort3 = (s, t, alle) => `${smuler(3, s)}
<div class="bredde s3"><div class="s3galleri"><div class="s3stor" style="--t:${FARGE[s.grupper[0]].hex};--t2:${FARGE[s.grupper[1] || s.grupper[0]].hex}">${bilde(s, "s3bilde", { lat: false })}</div>
<ul class="s3tommer" aria-label="Bildene">${s.bilde ? `<li><button type="button" aria-pressed="true" data-bilde="${s.bilde}" aria-label="Blomsterhodet"><img src="${s.bilde}" alt="" width="380" height="380"></button></li>` : ""}${s.stilker ? `<li><button type="button" aria-pressed="false" data-bilde="${s.stilker}" aria-label="Stilkene"><img src="${s.stilker}" alt="" width="711" height="760"></button></li>` : ""}<li><span class="mangler">${M.tegning("knopp")}<small>Pluggen</small></span></li></ul></div>
<div class="s3tekst"><p class="serie">${esc(SERIER[s.serie].navn)}</p><h1>${esc(s.fullt)}</h1><p class="art">Sørgeskabiosa · <i lang="la">Scabiosa atropurpurea</i></p>${ruter(s, t)}<div class="s3dyrk">${dyrkere(s)}</div><div class="handling">${folg(s, true)}</div></div></div>
<section class="bredde naboer" aria-labelledby="nab"><h2 id="nab" class="smalltittel">Flere i ${esc(SERIER[s.serie].navn)}</h2><ul class="fliser">${naboer(s, alle).slice(0, 6).map((x, i) => M.flis(x, i, t)).join("")}</ul></section>
${omArten()}`

  globalThis.BIBSIDER = { slekt: { 1: slekt1, 2: slekt2, 3: slekt3 }, sort: { 1: sort1, 2: sort2, 3: sort3 } }
})()

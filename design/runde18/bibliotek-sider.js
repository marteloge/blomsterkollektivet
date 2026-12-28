// RUNDE 18: slektssiden og sortssiden. Rene funksjoner som i bibliotek-mal.js.
// Teksten søkemotorer og skjermlesere trenger (omtalen, «også kalt», faktaene og droppene) står under blomstene.

(() => {
  const { BONDER, SERIER, ARTER, SLEKT } = globalThis.BIB
  const M = globalThis.BIBMAL
  const { esc, OPP, sorter, adresse } = M

  const smuler = (s) => `<nav class="bredde smuler" aria-label="Du er her"><ol><li><a href="bibliotek-ny.html">Plantebiblioteket</a></li><li>${s ? "<a href=\"bibliotek-ny-slekt.html\">Scabiosa</a>" : "<span aria-current=\"page\">Scabiosa</span>"}</li>${s ? `<li><span aria-current="page">${esc(s.fullt)}</span></li>` : ""}</ol></nav>`

  const artene = (alle) => Object.keys(ARTER).filter((id) => alle.some((s) => s.art === id))
  // Livssyklusen med hardførheten, med ◇ når noe av det er oppdiktet.
  const artmerke = (id, t) => {
    const a = ARTER[id]
    const tekst = t.filtre === "alle" ? `${M.HARDFOR[a.hardfor]} ${M.LEVETID[a.levetid].toLowerCase()}${a.sone ? ` · ${a.sone}` : ""}` : M.LEVETID[a.levetid]
    return t.filtre === "alle" || a.opp ? `${tekst} ${OPP}` : tekst
  }

  const omArten = (id) => {
    const a = ARTER[id]
    return `<div class="omen"><h2 id="om-${id}">Om ${a.navn.toLowerCase()}${a.opp ? ` ${OPP}` : ""}</h2><p>${esc(a.omtale)}</p><p class="dus">Også kalt ${a.andre.join(", ")}.</p><dl class="fakta"><div><dt>Latinsk</dt><dd><i lang="la">${a.latinsk}</i></dd></div><div><dt>Livssyklus</dt><dd>${M.LEVETID[a.levetid]}</dd></div><div><dt>Bruk</dt><dd>Snittblomst</dd></div><div><dt>Familie</dt><dd>${SLEKT.familie}</dd></div></dl></div>`
  }
  const omArtene = (ider, kred = "") => `<section class="bredde omarten" aria-label="Om artene">${ider.map(omArten).join("")}${kred}</section>`

  const droppliste = () => `<section class="bredde droppene" aria-labelledby="hvem"><h2 id="hvem" class="smalltittel">Dropp med scabiosa</h2><ul>${SLEKT.dropp.map((d) => `<li><a href="#">${M.ansikt(BONDER[d.bonde])}<span><b>${esc(d.navn)}</b><span>${esc(BONDER[d.bonde].merke)} · ${d.apent ? "Åpent" : "Kommer"}</span><span>${esc(d.tekst)}</span></span></a></li>`).join("")}</ul></section>`

  // Fanene er artene, med livssyklusen. Har slekten bare én art, er det ingen faner: arten står ved navnet.
  const faner = (t, alle, ider) => {
    const valgt = (t.valg.art || [])[0]
    const fane = (href, tekst, under, n, på, nokkel) => `<a class="fane" href="${esc(href)}"${på ? " aria-current=\"true\"" : ""} data-nokkel="fane:${nokkel}"><span>${tekst} <small>${n}</small></span>${under ? `<small class="fliv">${under}</small>` : ""}</a>`
    return `<nav class="faner artfaner" aria-label="Artene">${fane(adresse(M.utenGruppe(t, "art")), "Alle", "", alle.length, !valgt, "alle")}${ider.map((id) => fane(adresse({ ...M.utenGruppe(t, "art"), valg: { ...M.utenGruppe(t, "art").valg, art: [id] } }), `${ARTER[id].navn}${ARTER[id].opp ? ` ${OPP}` : ""}`, artmerke(id, t), alle.filter((s) => s.art === id).length, valgt === id, id)).join("")}</nav>`
  }

  // Slektssiden i deler med hver sin id, så skriptet kan bytte en del uten å tegne blomstene på nytt.
  const slektDeler = (t, alle) => {
    const ider = artene(alle)
    const en = ider.length === 1
    const valgt = (t.valg.art || [])[0]
    const artlinje = (id) => `<p class="artlinje"><i lang="la">${ARTER[id].latinsk}</i> · ${artmerke(id, t)}</p>`
    return {
      hode: `<div class="slnavn"><h1>Scabiosa</h1>${en ? `<p class="art">${ARTER[ider[0]].navn} · ${artmerke(ider[0], t)}</p>` : ""}</div><ul class="merker"><li>${sorter(alle.length)}</li>${en ? "" : `<li>${ider.length} arter</li>`}<li>Snittblomst</li></ul>${M.folg("Scabiosa")}${M.menyknapp(t, { nokkel: "menyknapp-topp" })}${M.bryter(t)}`,
      faner: en ? "" : `${faner(t, alle, ider)}${valgt ? artlinje(valgt) : ""}`,
      meny: M.meny(alle, t),
      valgte: M.valgte(t),
      treff: M.treffliste(alle, t),
      om: omArtene(valgt ? [valgt] : ider),
    }
  }
  const slekt = (t, alle) => {
    const d = slektDeler(t, alle)
    return `${smuler()}
<header class="bredde sl1" id="slekthode">${d.hode}</header>
<div class="bredde arbeid" id="arbeid">
<aside class="filtermeny" id="meny" aria-labelledby="menytittel"><div class="menyinn" id="menyinn">${d.meny}</div></aside>
<div class="arbeidinn">
<div id="faner">${d.faner}</div>
<div id="valgte">${d.valgte}</div>
<div class="scene" id="scene"><div id="treff">${d.treff}</div><aside class="panel" id="panel" aria-labelledby="dnavn" hidden></aside></div>
</div>
</div>
${droppliste()}
<div id="omarter">${d.om}</div>`
  }

  const naboer = (s, alle) => {
    const andre = alle.filter((x) => x.handle !== s.handle)
    return [...andre.filter((x) => x.art === s.art && x.serie === s.serie), ...andre.filter((x) => !(x.art === s.art && x.serie === s.serie))].slice(0, 10)
  }

  const sort = (s, t, alle) => `${smuler(s)}
<div class="bredde s1"><div class="s1bilde${s.foto ? " s1foto" : ""}">${s.foto ? `<img class="s1stilk" src="${s.foto.url}" alt="" width="900" height="600" style="--fokus:${s.foto.fokus}">` : s.stilker ? `<img class="s1stilk" src="${s.stilker}" alt="" width="711" height="760">` : s.bilde ? `<img class="s1stilk s1bare" src="${s.bilde}" alt="" width="380" height="380">` : M.plass("s1stilk")}${(s.foto || s.stilker) && s.bilde ? `<img class="s1hode" src="${s.bilde}" alt="" width="380" height="380">` : ""}</div>
<div class="s1tekst"><p class="serie">${esc(ARTER[s.art].navn)}${s.serie ? ` · ${SERIER[s.serie]}-serien` : ""}</p><h1>${esc(s.fullt)}${s.oppdiktet ? ` ${OPP}` : ""}</h1>${M.merker(s, t, { alt: true })}${M.dyrkere(s)}<div class="handling">${M.folg(s.fullt, true)}</div></div></div>
<section class="bredde naboer" aria-labelledby="nab"><h2 id="nab" class="smalltittel">Flere scabiosa</h2>${M.klynge(naboer(s, alle), 0, 40)}</section>
${omArtene([s.art], `<p class="dus kreditt">Foto: ${s.foto ? "Unsplash (plassholder, ikke denne sorten)" : "Danziger"}</p>`)}`

  globalThis.BIBSIDER = { slekt, slektDeler, sort }
})()

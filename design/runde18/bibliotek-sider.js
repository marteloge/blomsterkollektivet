// RUNDE 18: slektssiden og sortssiden. Rene funksjoner som i bibliotek-mal.js.
// Teksten søkemotorer og skjermlesere trenger (omtalen, «også kalt», faktaene og droppene) står under blomstene.

(() => {
  const { BONDER, SERIER, ARTER, SLEKT, FARGE } = globalThis.BIB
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
  const omArtene = (ider) => `<section class="bredde omarten" aria-label="Om artene">${ider.map(omArten).join("")}</section>`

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

  // GALLERIET på sortssiden. Én fast ramme for alle bildene: frilagte bilder står på sortens farge, foto fyller rammen.
  // Bare bildet som vises, har src. Skriptet laster det neste og det forrige når siden står, så de er klare ved trykk.
  // Med ett bilde: ingen piler, ingen småbilder. Står ikke hodet i galleriet, står det fast i en sirkel nede til høyre.
  const ROLLE = { stilker: "Stilkene", portrett: "Blomsterhodet", plante: "I åkeren", bukett: "I bukett", plugg: "Pluggen", annet: "Bilde" }
  const altFor = (x, s) => (x.rolle === "stilker" ? `Stilkene til ${s.fullt}` : x.rolle === "portrett" ? `Blomsterhodet til ${s.fullt}` : x.laant ? `Skabiosa i åkeren (plassholder, ikke ${s.fullt})` : `${s.fullt} i åkeren`)
  const galleri = (s) => {
    const b = s.bilder || []
    const farger = `--t:${FARGE[s.grupper[0]].hex};--t2:${FARGE[s.grupper[1] || s.grupper[0]].hex}`
    if (!b.length) return `<div class="galleri" style="${farger}"><div class="gramme gtom">${M.plass("s1stilk")}</div></div>`
    const flere = b.length > 1
    const fokus = (x) => (x.fokus ? ` style="--fokus:${x.fokus}"` : "")
    const hode = !flere && s.bilde && b[0].rolle !== "portrett" ? `<img class="s1hode" src="${s.bilde}" alt="" width="380" height="380">` : ""
    const bilde = (x, i) => `<figure class="gbilde${x.frilagt ? " gfri" : ""}${x.rolle === "portrett" ? " gport" : ""}${i ? "" : " na"}" data-i="${i}"${i ? " aria-hidden=\"true\"" : ""}><img ${i ? "data-src" : "src"}="${x.url}" alt="${esc(altFor(x, s))}"${fokus(x)} draggable="false"></figure>`
    const sma = (x, i) => `<button type="button" class="gsmabilde${x.frilagt ? " gfri" : ""}" data-gvelg="${i}" data-rolle="${ROLLE[x.rolle]}" aria-label="Bilde ${i + 1} av ${b.length}: ${ROLLE[x.rolle]}"${i ? "" : " aria-current=\"true\""}><img src="${x.url}" alt=""${fokus(x)} loading="lazy" draggable="false"></button>`
    return `<section class="galleri${flere ? " flere" : ""}" aria-label="Bilder av ${esc(s.fullt)}" style="${farger}">
<div class="gramme"${flere ? " tabindex=\"0\" role=\"group\" aria-roledescription=\"bildegalleri\" aria-label=\"Bildene. Bla med piltastene.\"" : ""}>${b.map(bilde).join("")}${hode}${flere ? `<button type="button" class="rund forrige gpil" data-gbla="-1" aria-label="Forrige bilde"></button><button type="button" class="rund neste gpil" data-gbla="1" aria-label="Neste bilde"></button><p class="gteller" aria-live="polite"><span>1 av ${b.length}</span><span class="skjult">: ${ROLLE[b[0].rolle]}</span></p>` : ""}</div>
${flere ? `<div class="gsma">${b.map(sma).join("")}</div>` : ""}</section>`
  }

  const sort = (s, t, alle) => `${smuler(s)}
<div class="bredde s1">${galleri(s)}
<div class="s1tekst"><h1>${esc(s.fullt)}${s.oppdiktet ? ` ${OPP}` : ""}</h1><p class="serie">${M.underMedSerie(s, t)}</p>${M.merker(s, t, { alt: true })}${M.dyrkere(s)}<div class="handling">${M.folg(s.fullt, true)}</div></div></div>
<section class="bredde naboer" aria-labelledby="nab"><h2 id="nab" class="smalltittel">Flere scabiosa</h2>${M.klynge(naboer(s, alle), t, 0, 40)}</section>
${omArtene([s.art])}`

  globalThis.BIBSIDER = { slekt, slektDeler, sort }
})()

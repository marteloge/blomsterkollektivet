// Lager dropp-1.html, dropp-2.html og dropp-3.html av de samme droppene, så de tre retningene viser det samme.
// Kjør fra roten av repoet: bun design/runde15/dropp-lag.js
// Droppene er eksempler. Bildene er de ekte fra apps/storefront/public (kopiert til assets/). Scoop har de ekte tallene
// fra den lokale butikken: frist 31. januar, sendes april 2027, ingressen og toppbildet. Resten er laget for skissen.

import { writeFileSync } from "node:fs"
import { join } from "node:path"

const MAPPE = import.meta.dir

const BONDER = {
  byen: { merke: "Blomster i Byen", sted: "Stavanger", bilde: "assets/folk/marte.jpg" },
  vase: { merke: "Blom i Vase", sted: "Klepp", bilde: null },
}

const hode = (fil, navn) => ({ src: `assets/hoder/${fil}.webp`, navn })
const SCOOP = [
  hode("banana-scoop", "Banana"), hode("focal-scoop-white", "White"), hode("red-velvet-scoop", "Red Velvet"),
  hode("lavender-scoop", "Lavender"), hode("candy-scoop", "Candy"), hode("bon-bon-scoop-punch", "Punch"),
  hode("sweet-cherry-scoop", "Sweet Cherry"), hode("marshmallow-scoop", "Marshmallow"),
  hode("raspberry-ripple-scoop", "Raspberry Ripple"), hode("bon-bon-scoop-french-vanilla", "French Vanilla"),
  hode("bon-bon-scoop-sweetness", "Sweetness"), hode("focal-scoop-popsicle", "Popsicle"),
  hode("hoop-scoop-strawberry", "Strawberry"),
]
const ZINNIA = hode("zinnia-korall", "Zinnia")
const KOSMOS = hode("sensation", "Kosmos Sensation")
const KORN = hode("kornblomst", "Kornblomst")
const RINGBLOMST = hode("ringblomst", "Ringblomst")

const scoop = {
  id: "scoop", navn: "Scoop", bonder: ["byen"], status: "apent",
  ingress: "Skabiosa med tette, runde blomster på lange stilker.",
  lapp: "35 dager igjen", frist: "31. januar", sendes: "April 2027",
  hoder: SCOOP, topp: "assets/topp/scoop.webp", ki: true,
}
const sommer = {
  id: "sommer", navn: "Sommerblomster til snitt", bonder: ["vase"], status: "apent",
  ingress: "Zinnia, kosmos, kornblomst og ringblomst. Blomstrer hele sommeren.",
  lapp: "48 dager igjen", frist: "14. februar", sendes: "Mai 2027",
  hoder: [ZINNIA, KOSMOS, KORN, RINGBLOMST],
}
const felles = {
  id: "rogaland", navn: "Rogalandsbrettet", bonder: ["byen", "vase"], status: "apent",
  ingress: "Skabiosa fra Stavanger og sommerblomster fra Klepp i samme pakke.",
  lapp: "62 dager igjen", frist: "28. februar", sendes: "Mai 2027",
  hoder: [SCOOP[2], SCOOP[6], ZINNIA, SCOOP[8], KOSMOS, KORN],
}
const sommerskabiosa = {
  id: "sommerskabiosa", navn: "Sommerskabiosa", bonder: ["byen"], status: "kommer",
  lapp: "Åpner om 45 dager", apner: "11. februar", sendes: "Juni 2027",
  hoder: [SCOOP[11], SCOOP[12], SCOOP[7]],
}
const kosmos = {
  id: "kosmos", navn: "Kosmos og kornblomst", bonder: ["vase"], status: "kommer",
  lapp: "Kommer", sendes: "Juni 2027", hoder: [KOSMOS, KORN],
}
// Sluttsalg: fristen er ute, det som er igjen selges fram til droppet lukker for pakking, og bestillingen er bindende.
const scoopSlutt = { ...scoop, fase: "sluttsalg", lapp: "Sluttsalg, 3 dager igjen", stenger: "3. februar" }
// Stengt: status «pakkes». Medusa viser ikke slike dropp i listen i dag (SYNLIGE_DROPP). Forslag.
const vaarskabiosa = {
  id: "vaarskabiosa", navn: "Vårskabiosa", bonder: ["vase"], status: "stengt",
  lapp: "Stengt", sendes: "April 2027", hoder: [SCOOP[0], SCOOP[1], SCOOP[4]],
}

const TILSTANDER = {
  flere: [scoop, sommer, felles, sommerskabiosa, kosmos],
  ett: [scoop],
  ingen: [],
  sluttsalg: [scoopSlutt, sommer, sommerskabiosa, vaarskabiosa],
}
const TILSTANDNAVN = { flere: "Flere åpne", ett: "Ett åpent", ingen: "Ingen dropp", sluttsalg: "Sluttsalg og stengt" }

const RETNINGER = [
  { n: 1, navn: "Vinduet", om: "Droppet som haster mest, står stort med toppbildet. Navnet er overskriften." },
  { n: 2, navn: "Lista", om: "Overskriften er tallet. Pluggene står små i toppen, og droppene er lave rader." },
  { n: 3, navn: "Bedet", om: "Pluggene er toppen. Ingen stor overskrift, og dagens kort rett under." },
]

// PLUGGENE: tekstene er kortet ned fra dropp.plugg i meldingene.
const PLUGGER = [
  { tittel: "En ung plante med egen rotklump", kort: "Egen rotklump", tekst: "Bonden har drevet den fram i brett.", alt: "Liten plugg med synlige røtter under jordklumpen" },
  { tittel: "Rett i jorda", kort: "Rett i jorda", tekst: "Plant den ut når frosten er over.", alt: "Plugg med brede blader over en tegnet plantegrop" },
  { tittel: "Blomstrer tidligere", kort: "Blomstrer tidligere", tekst: "Flere ukers forsprang på frø du sår ute.", alt: "Grønn plugg omgitt av små tegnede blomster" },
]

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const perRad = (antall) => (antall <= 3 ? antall : antall <= 6 ? 3 : 4)
const liste = (ord) => (ord.length < 2 ? ord.join("") : `${ord.slice(0, -1).join(", ")} og ${ord.at(-1)}`)

const motiv = (i, alt = true) => {
  const p = PLUGGER[i]
  const nr = `0${i + 1}`
  const dekor = i === 0
    ? `<img class="dekor" src="assets/plugg/rotter.svg" alt="">`
    : i === 1
      ? `<img class="dekor" src="assets/plugg/spade.svg" alt="">`
      : [1, 2, 3].map((b) => `<img class="blom blom-${b}" src="assets/plugg/blomst-${b}.svg" alt="">`).join("")
  return `<figure class="motiv" style="--i: ${i}"><img class="strek" src="assets/plugg/${nr}.svg" alt=""><img class="foto" src="assets/plugg/${nr}.webp" alt="${alt ? esc(p.alt) : ""}" width="1086" height="1448">${dekor}</figure>`
}

const portretter = (d) => `<span class="dportretter">${d.bonder.map((b) => {
  const bonde = BONDER[b]
  return `<span class="dportrett">${bonde.bilde ? `<img src="${bonde.bilde}" alt="" loading="lazy">` : `<span aria-hidden="true">${bonde.merke.charAt(0)}</span>`}</span>`
}).join("")}</span>`
const bondelinje = (d) => `<p class="dbonde">${portretter(d)}<span><b>${esc(liste(d.bonder.map((b) => BONDER[b].merke)))}</b><span class="sted">${esc([...new Set(d.bonder.map((b) => BONDER[b].sted))].join(" · "))}</span></span></p>`

const lappklasse = (d) => (d.fase === "sluttsalg" ? "lapp slutt" : d.status === "stengt" ? "lapp stengt" : d.status === "apent" ? "lapp hast" : "lapp")

const hodeklynge = (d, hoyst = 8) => {
  const vises = d.hoder.slice(0, hoyst)
  const flere = d.hoder.length - vises.length
  return `<ul class="sorthoder" style="--per: ${perRad(vises.length)}" aria-label="Sortene i ${esc(d.navn)}">${vises.map((h) => `<li><img src="${h.src}" alt="${esc(h.navn)}" loading="lazy"></li>`).join("")}${flere > 0 ? `<li class="flere" aria-label="og ${flere} sorter til">+${flere}</li>` : ""}</ul>`
}

const knappetekst = (d) => (d.status === "stengt" ? `Følg ${BONDER[d.bonder[0]].merke}` : d.status === "apent" ? "Gå til droppet" : "Se hele droppet")
const knappeklasse = (d) => (d.status === "apent" ? "knapp kortlenke" : "knapp lett kortlenke")

const droppom = (d) => {
  if (d.status === "stengt") {
    return `<p class="droppom">Bonden pakker nå. Sendes <b>${esc(d.sendes.toLowerCase())}</b></p>`
  }
  return `<p class="droppom">Sendes <b>${esc(d.sendes)}</b>${d.fase === "sluttsalg" ? `<span class="bindende">Bindende bestilling</span>` : ""}</p>`
}

// Kortet fra i dag (droppliste.tsx), med sluttsalg og stengt i tillegg.
const kort = (d, st, i) => {
  const id = `k-${st}-${d.id}`
  return `<li class="glir" style="--i: ${i}"><article class="dkort${d.status === "stengt" ? " stengt" : ""}">
  <div class="kortlinje"><h3 id="${id}">${esc(d.navn)}</h3><span class="${lappklasse(d)}">${esc(d.lapp)}</span></div>
  ${droppom(d)}
  ${bondelinje(d)}
  <div class="klynge">${hodeklynge(d)}</div>
  <div class="droppfot"><a class="${knappeklasse(d)}" href="#" aria-describedby="${id}">${esc(knappetekst(d))}</a></div>
</article></li>`
}

const telle = (dropp) => ({
  apne: dropp.filter((d) => d.status === "apent").length,
  kommer: dropp.filter((d) => d.status === "kommer").length,
})
const statuspiller = (dropp) => {
  const { apne, kommer } = telle(dropp)
  if (!apne && !kommer) {
    return `<span class="status">Ingen åpne nå</span>`
  }
  return `${apne ? `<span class="status s-na">${apne} ${apne === 1 ? "åpent" : "åpne"} nå</span>` : ""}${kommer ? `<span class="status s-forst">${kommer} kommer</span>` : ""}`
}

const EPOST = (st, knapp = "Si fra til meg") => `<form class="epost" action="#" onsubmit="return false"><label class="skjult" for="epost-${st}">E-postadresse</label><input id="epost-${st}" type="email" placeholder="E-postadressen din" autocomplete="email"><button class="knapp" type="submit">${knapp}</button></form>`
const FOLG = `<ul class="folgliste">${Object.values(BONDER).map((b) => `<li><span class="dportrett">${b.bilde ? `<img src="${b.bilde}" alt="">` : `<span aria-hidden="true">${b.merke.charAt(0)}</span>`}</span><span><b>${b.merke}</b>${b.sted}</span><a class="knapp lett" href="#">Følg</a></li>`).join("")}</ul>`

// ==========================================================================================
// RETNING 1: VINDUET
// ==========================================================================================
const vindu = (d, st) => {
  const id = `v-${st}-${d.id}`
  const fakta = d.fase === "sluttsalg"
    ? `<span class="${lappklasse(d)}">${esc(d.lapp)}</span> <span>Sendes <b>${esc(d.sendes.toLowerCase())}</b></span>`
    : `<span class="${lappklasse(d)}">${esc(d.lapp)}</span> <span>Bestill innen <b>${esc(d.frist)}</b></span> <span>Sendes <b>${esc(d.sendes.toLowerCase())}</b></span>`
  return `<article class="vindu glir${d.topp ? "" : " uten-bilde"}" aria-labelledby="${id}">
  ${d.topp ? `<img class="vindubilde" src="${d.topp}" alt="" width="1672" height="941">` : ""}
  <div class="vinduinn">
    ${bondelinje(d)}
    <h2 id="${id}"${d.navn.length > 10 ? ` class="langt"` : ""}>${esc(d.navn)}</h2>
    <p class="ingress">${esc(d.ingress)}</p>
    <p class="fakta">${fakta}</p>
    ${d.fase === "sluttsalg" ? `<p class="sluttekst">Fristen var ${esc(d.frist)}. Det som er igjen, selges fram til ${esc(d.stenger)}. Bestillingen er bindende.</p>` : ""}
    <a class="knapp stor kortlenke" href="#" aria-describedby="${id}">Gå til droppet</a>
  </div>
  ${hodeklynge(d)}
  ${d.ki ? `<span class="ki">Bildet er laget med KI</span>` : ""}
</article>`
}

const r1Pluggene = (st) => `<section class="pluggene" id="plugg-${st}" aria-labelledby="plugg-tittel-${st}">
  <div>
    <h2 id="plugg-tittel-${st}">Hva er en plugg?</h2>
    <p class="forklar">Et dropp er pluggplanter fra én bonde. Du bestiller nå, og alt sendes samlet når det er tid for å plante.</p>
  </div>
  ${PLUGGER.map((p, i) => `<div class="plugg">${motiv(i)}<div><b>${p.tittel}</b><span>${p.tekst}</span></div></div>`).join("\n  ")}
</section>`

const r1 = (st, dropp) => {
  const etikett = `<div class="etikett"><h1>Alle dropp</h1>${statuspiller(dropp)}<a class="pil" href="#plugg-${st}">Hva er et dropp?</a></div>`
  if (!dropp.length) {
    return `${etikett}
<article class="vindu tomt glir" aria-labelledby="tom-${st}">
  <div class="tegninger" aria-hidden="true">
    <img src="assets/tegninger/kosmos.svg" alt="" style="right: 34%; top: 6%; width: 40%">
    <img src="assets/tegninger/skabiosa.svg" alt="" style="right: 6%; top: 34%; width: 34%">
    <img src="assets/tegninger/knopp.svg" alt="" style="right: 44%; top: 56%; width: 22%">
  </div>
  <div class="vinduinn">
    <h2 id="tom-${st}">Ingen åpne dropp nå</h2>
    <p class="ingress">Bøndene legger ut dropp før sesongen. Skriv e-postadressen din, så sier vi fra når det første åpner.</p>
    ${EPOST(st)}
    <p class="folgtittel">Eller følg en bonde, og få e-post når hun åpner et dropp:</p>
    ${FOLG}
  </div>
</article>
${r1Pluggene(st)}`
  }
  const [forst, ...resten] = dropp
  const under = resten.length
    ? `<ul class="resten">${resten.map((d, i) => kort(d, st, i + 1)).join("\n")}</ul>`
    : `<div class="neste glir" style="--i: 1"><p><b>Flere dropp kommer.</b> Få e-post når neste åpner.</p>${EPOST(st)}</div>`
  return `${etikett}
${vindu(forst, st)}
${under}
${r1Pluggene(st)}`
}

// ==========================================================================================
// RETNING 2: LISTA
// ==========================================================================================
const RING = `<svg viewBox="0 0 120 100" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="#1546BD" stroke-width="3" stroke-linecap="round"><path vector-effect="non-scaling-stroke" d="M66 10 C30 6 8 26 9 52 C10 80 40 94 68 90 C98 86 114 66 110 42 C106 18 84 6 56 9 C48 10 41 12 36 15"/></svg>`

const rad = (d, st, i) => {
  const id = `r-${st}-${d.id}`
  const apent = d.status === "apent"
  const fakta = d.status === "stengt"
    ? `<div><dt>Stengt</dt><dd>Pakkes nå</dd></div><div><dt>Sendes</dt><dd>${esc(d.sendes)}</dd></div>`
    : apent
      ? `<div><dt>${d.fase === "sluttsalg" ? "Selges til" : "Bestill innen"}</dt><dd>${esc(d.fase === "sluttsalg" ? d.stenger : d.frist)}</dd></div><div><dt>Sendes</dt><dd>${esc(d.sendes)}</dd></div>${d.fase === "sluttsalg" ? `<div class="bindende">Bindende bestilling</div>` : ""}`
      : `<div><dt>Åpner</dt><dd>${esc(d.apner ?? "Dato kommer")}</dd></div><div><dt>Sendes</dt><dd>${esc(d.sendes)}</dd></div>`
  const klasse = d.status === "stengt" ? " stengt" : apent ? "" : " kommer"
  return `<li class="glir" style="--i: ${i}"><article class="drad${klasse}">
  <div class="radhoder">${hodeklynge(d, 4)}</div>
  <div class="radnavn"><span class="${lappklasse(d)}">${esc(d.lapp)}</span><h3 id="${id}">${esc(d.navn)}</h3>${bondelinje(d)}</div>
  <dl class="radfakta">${fakta}</dl>
  <div class="radfot"><a class="${knappeklasse(d)}" href="#" aria-describedby="${id}">${esc(knappetekst(d))}</a></div>
</article></li>`
}

const r2Topp = (st, dropp) => {
  const { apne } = telle(dropp)
  const tall = apne === 1 ? "Ett" : String(apne)
  const tittel = apne
    ? `<h1><span class="ring">${tall}${RING}</span> dropp er ${apne === 1 ? "åpent" : "åpne"}</h1>`
    : `<h1>Ingen åpne dropp nå</h1>`
  const tekst = apne
    ? "Bestill nå. Bonden sender alt samlet når det er tid for å plante."
    : "Bøndene legger ut dropp før sesongen. Få beskjed når det første åpner."
  return `<section class="topp bredde">
  <div>${tittel}<p>${tekst}</p></div>
  <ol class="medaljer" aria-label="Hva er en plugg?">
    ${PLUGGER.map((p, i) => `<li>${motiv(i)}<b>${p.kort}</b></li>`).join("\n    ")}
  </ol>
</section>`
}

const r2 = (st, dropp) => {
  const apne = dropp.filter((d) => d.status === "apent")
  const kommer = dropp.filter((d) => d.status === "kommer")
  const stengt = dropp.filter((d) => d.status === "stengt")
  let i = 0
  const deler = []
  if (apne.length) {
    deler.push(`<ol class="rader">${apne.map((d) => rad(d, st, i++)).join("\n")}</ol>`)
  }
  if (!dropp.length || (apne.length && !kommer.length && !stengt.length)) {
    deler.push(`${apne.length ? `<h2 class="skille">Neste dropp</h2>` : ""}<div class="drad beskjed glir" style="--i: ${i++}">
  <img class="tegning" src="assets/plugg/03.svg" alt="">
  <div><h3>${apne.length ? "Få beskjed når neste åpner" : "Få beskjed når et dropp åpner"}</h3><p>Én e-post når det åpner. Ikke mer.</p></div>
  ${EPOST(st)}
</div>`)
  }
  if (kommer.length) {
    deler.push(`<h2 class="skille"><span class="status s-forst">Kommer</span></h2><ol class="rader">${kommer.map((d) => rad(d, st, i++)).join("\n")}</ol>`)
  }
  if (stengt.length) {
    deler.push(`<h2 class="skille"><span class="status">Nettopp stengt</span></h2><ol class="rader">${stengt.map((d) => rad(d, st, i++)).join("\n")}</ol>`)
  }
  if (!dropp.length) {
    deler.push(`<h2 class="skille">Følg en bonde, og få e-post når hun åpner et dropp</h2><ul class="folgrader">${Object.values(BONDER).map((b) => `<li><span class="dportrett">${b.bilde ? `<img src="${b.bilde}" alt="">` : `<span aria-hidden="true">${b.merke.charAt(0)}</span>`}</span><span><b>${b.merke}</b>${b.sted}</span><a class="knapp lett" href="#">Følg</a></li>`).join("")}</ul>`)
  }
  return `${r2Topp(st, dropp)}
<section class="bredde droppene" aria-label="Droppene">
${deler.join("\n")}
</section>`
}

// ==========================================================================================
// RETNING 3: BEDET
// ==========================================================================================
const r3 = (st, dropp) => {
  const bed = `<section class="bed" aria-labelledby="bed-${st}">
  <div class="etikett bredde"><h1 id="bed-${st}">Alle dropp</h1>${statuspiller(dropp)}</div>
  <ol class="bedrad bredde" aria-label="Hva er en plugg?">
    ${PLUGGER.map((p, i) => `<li>${motiv(i)}<b class="lang">${p.tittel}</b><b class="kort">${p.kort}</b><span>${p.tekst}</span></li>`).join("\n    ")}
  </ol>
</section>`
  if (!dropp.length) {
    return `${bed}
<section class="bredde droppene">
  <div class="tomt glir">
    <div>
      <h2>Ingen åpne dropp nå</h2>
      <p>Bøndene legger ut dropp før sesongen. Skriv e-postadressen din, så sier vi fra når det første åpner.</p>
      ${EPOST(st)}
    </div>
    <div>
      <p class="folgtittel">Eller følg en bonde, og få e-post når hun åpner et dropp:</p>
      ${FOLG}
    </div>
  </div>
</section>`
  }
  const ekstra = dropp.length === 1
    ? `<li class="nestekort glir" style="--i: 1"><h3>Flere dropp kommer</h3><p>Få e-post når neste dropp åpner, eller følg en bonde.</p>${EPOST(st)}${FOLG}</li>`
    : ""
  return `${bed}
<section class="bredde droppene" aria-label="Droppene">
  <ul class="dkortliste">${dropp.map((d, i) => kort(d, st, i)).join("\n")}${ekstra}</ul>
</section>`
}

// ==========================================================================================
// SIDEN
// ==========================================================================================
const side = (r) => {
  const lag = { 1: r1, 2: r2, 3: r3 }[r.n]
  const tilstander = Object.entries(TILSTANDER)
    .map(([st, dropp]) => `<div class="tilstand" data-vis="${st}">\n${r.n === 1 ? `<div class="bredde">\n${lag(st, dropp)}\n</div>` : lag(st, dropp)}\n</div>`)
    .join("\n\n")
  return `<!doctype html>
<html lang="nb" data-tilstand="flere">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Runde 15 · Alle dropp · ${r.n}. ${r.navn}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gloock&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="dropp.css">
<script>
  // Før siden tegnes: JavaScript finnes, og tilstanden fra adressen (?tilstand=flere|ett|ingen|sluttsalg, ?rolig=1).
  (function () {
    var rot = document.documentElement
    var sok = new URLSearchParams(location.search)
    var st = sok.get("tilstand")
    rot.classList.add("js")
    if (["flere", "ett", "ingen", "sluttsalg"].indexOf(st) >= 0) rot.dataset.tilstand = st
    if (sok.get("rolig")) rot.classList.add("rolig")
  })()
</script>
</head>
<body class="r${r.n}">
<a class="hopplenke" href="#innhold">Til innholdet</a>
<header class="hode">
  <a class="logo" href="dropp.html">Blomsterkollektivet</a>
  <button class="menyknapp" type="button" aria-expanded="false" aria-controls="meny"><span class="menystrek" aria-hidden="true"></span>Meny</button>
  <nav id="meny" aria-label="Hovedmeny"><a href="#" aria-current="page">Dropp</a><a href="#">Planter</a><a href="#">Bønder</a><a href="#">Min side</a></nav>
</header>

<main id="innhold" class="alledropp">
${tilstander}
</main>

<footer class="bunn">
  <span class="logo">Blomsterkollektivet</span>
  <a href="#">hei@blomsterkollektivet.no</a>
  <a href="#">Om oss</a>
  <a href="#">For bønder</a>
</footer>

<nav class="provevelger" aria-label="Skissen">
  <div class="rad"><span>Retning</span>${RETNINGER.map((x) => `<a href="dropp-${x.n}.html" data-retning${x.n === r.n ? ` aria-current="page"` : ""}>${x.n}. ${x.navn}</a>`).join("")}<a href="dropp.html">Oversikten</a></div>
  <div class="rad"><span>Tilstand</span>${Object.entries(TILSTANDNAVN).map(([st, navn]) => `<a href="?tilstand=${st}" data-tilstand-lenke="${st}">${navn}</a>`).join("")}</div>
</nav>
<script src="dropp.js"></script>
</body>
</html>
`
}

for (const r of RETNINGER) {
  writeFileSync(join(MAPPE, `dropp-${r.n}.html`), side(r))
}
console.log("Laget dropp-1.html, dropp-2.html og dropp-3.html")

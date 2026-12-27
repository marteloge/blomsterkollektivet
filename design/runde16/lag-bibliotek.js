// RUNDE 16: lager sidene bibliotek-*.html med innholdet ferdig skrevet, så de virker uten JavaScript.
// Kjøres fra roten av repoet: bun design/runde16/lag-bibliotek.js
// Markeringen kommer fra bibliotek-mal.js og bibliotek-sider.js, de samme funksjonene som nettleseren bruker.

const { readFileSync, writeFileSync } = require("node:fs")
const { join } = require("node:path")

const mappe = __dirname
for (const fil of ["bibliotek-data.js", "bibliotek-mal.js", "bibliotek-sider.js"]) {
  new Function(readFileSync(join(mappe, fil), "utf8"))()
}
const { BIB, BIBMAL: M, BIBSIDER: S } = globalThis

const RETNINGER = {
  1: { navn: "Fargeklyngen", kort: "Blomstene i en klynge etter farge. Sorten kommer i et panel." },
  2: { navn: "Hyllene", kort: "Samlinger på hyller du blar sidelengs i. Sorten har egen side." },
  3: { navn: "Fargekartet", kort: "Fargede fliser, filtre i en spalte og en blomstringskalender. Sorten åpner seg på stedet." },
}

const t = M.lesAdresse("")
const alle = BIB.sorter(13)
const banana = alle[0]

const hode = (r) => `<header class="hode">
  <a class="logo" href="bibliotek.html">Blomsterkollektivet</a>
  <nav aria-label="Hovedmeny"><a href="#">Dropp</a><a href="bibliotek-${r}.html" aria-current="page">Planter</a><a href="#">Bønder</a><a href="#">Min side</a></nav>
  <button type="button" class="meny"><i aria-hidden="true"></i>Meny</button>
</header>`

const ark = `<div class="ark" id="ark" hidden>
  <div class="arkbak" data-lukkark></div>
  <section class="arkinn" role="dialog" aria-modal="true" aria-labelledby="arktittel">
    <header class="arktopp"><h2 id="arktittel">Filtre</h2><button type="button" class="rund lukk" data-lukkark aria-label="Lukk filtrene"></button></header>
    <div class="arkinnhold" id="arkinnhold"></div>
  </section>
</div>
<div class="bakteppe" data-lukkvalg hidden></div>`

const styring = (r, side) => `<div class="styring" role="region" aria-label="Styring for skissen">
  <b>${r}. ${RETNINGER[r].navn}</b>
  <span class="sgruppe" data-styr="antall">Sorter <a href="?antall=13" data-antall="13">13</a><a href="?antall=60" data-antall="60">60</a><a href="?antall=300" data-antall="300">300</a></span>
  <span class="sgruppe" data-styr="filtre">Filtre <a href="?" data-filtre="alle">med nye ◇</a><a href="?filtre=idag" data-filtre="idag">bare i dag</a></span>
  <span class="sgruppe">Side <a href="bibliotek-${r}.html"${side === "oversikt" ? " aria-current=\"page\"" : ""}>Oversikt</a><a href="bibliotek-${r}-slekt.html"${side === "slekt" ? " aria-current=\"page\"" : ""}>Slekt</a><a href="bibliotek-${r}-sort.html?sort=banana-scoop"${side === "sort" ? " aria-current=\"page\"" : ""}>Sort</a></span>
  <a href="bibliotek.html">Alle retninger</a>
</div>`

const dok = ({ r, side, tittel, kropp }) => `<!doctype html>
<html lang="nb" data-retning="${r}" data-side="${side}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${tittel}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gloock&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="bibliotek.css">
<!-- Laget av lag-bibliotek.js. Adressen: ?antall=13|60|300, ?filtre=idag (bare filtrene som kan bygges i dag), ?rolig=1, ?ren=1 (uten styringen). -->
<script>
{
  const r = document.documentElement
  const s = new URLSearchParams(location.search)
  r.classList.add("js")
  if (s.get("ren") === "1") r.classList.add("ren")
  if (s.get("rolig") === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches) r.classList.add("rolig")
}
</script>
<script src="bibliotek-data.js" defer></script>
<script src="bibliotek-mal.js" defer></script>
<script src="bibliotek-sider.js" defer></script>
<script src="bibliotek.js" defer></script>
</head>
<body>
<a class="hopplenke" href="#innhold">Hopp til innholdet</a>
${hode(r)}
<main id="innhold">
${kropp}
</main>
${ark}
${styring(r, side)}
</body>
</html>
`

const OVERSIKT = {
  1: () => `<div class="bredde topp1"><h1>Plantebiblioteket</h1><p class="antall" id="antall" role="status">${M.antallTekst(alle.length, alle.length)}</p>${M.sok(t)}</div>
<div class="filterlinje"><div class="bredde" id="filtre">${M.filtre1(alle, t)}</div></div>
<div class="bredde flere" id="flere" hidden><div class="flereinn" id="flereinn">${M.flere1(alle, t)}</div></div>
<div class="bredde" id="valgte">${M.valgte(t)}</div>
<div class="bredde scene" id="scene"><div id="treff">${M.treff1(alle, t)}</div><aside class="panel" id="panel" aria-labelledby="dnavn" hidden></aside></div>
<p class="bredde kreditt">Foto: Danziger</p>`,
  2: () => `<div class="bredde topp2"><h1>Plantebiblioteket</h1>${M.sok(t)}</div>
<div class="filterlinje"><div class="bredde filtre2" id="filtre">${M.filtre2(alle, t)}</div></div>
<div class="bredde valgtlinje"><p class="antall" id="antall" role="status">${M.antallTekst(alle.length, alle.length)}</p><div id="valgte">${M.valgte(t)}</div></div>
<div class="bredde" id="treff">${M.treff2(alle, t)}</div>
<p class="bredde kreditt">Foto: Danziger</p>`,
  3: () => `<div class="bredde r3">
<aside class="spalte" id="filtre" aria-label="Filtre">${M.filtre3(alle, t)}</aside>
<div class="r3hoved">
<div class="topp3"><h1>Plantebiblioteket</h1>${M.sok(t)}<label class="rekkefolge"><span>Rekkefølge</span><select id="rekkefolge"><option value="farge">Farge</option><option value="navn">Navn</option><option value="bestill">Kan bestilles først</option></select></label></div>
<div class="mobillinje">${M.filterknapp(t)}<p class="antall" id="antall" role="status">${M.antallTekst(alle.length, alle.length)}</p></div>
<div id="kalender">${M.kalender(alle, t)}</div>
<div id="valgte">${M.valgte(t)}</div>
<div id="treff">${M.treff3(alle, t)}</div>
<p class="kreditt">Foto: Danziger</p>
</div>
</div>`,
}

for (const r of [1, 2, 3]) {
  const navn = RETNINGER[r].navn
  writeFileSync(join(mappe, `bibliotek-${r}.html`), dok({ r, side: "oversikt", tittel: `${r}. ${navn} · Plantebiblioteket · runde 16`, kropp: OVERSIKT[r]() }))
  writeFileSync(join(mappe, `bibliotek-${r}-slekt.html`), dok({ r, side: "slekt", tittel: `Scabiosa · ${r}. ${navn} · runde 16`, kropp: S.slekt[r](t, alle) }))
  writeFileSync(join(mappe, `bibliotek-${r}-sort.html`), dok({ r, side: "sort", tittel: `Banana Scoop · ${r}. ${navn} · runde 16`, kropp: `<div id="side">${S.sort[r](banana, t, alle)}</div>` }))
}
console.log("Laget 9 sider")

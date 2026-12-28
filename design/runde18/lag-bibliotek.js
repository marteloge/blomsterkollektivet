// RUNDE 18: lager bibliotek-ny.html, bibliotek-ny-slekt.html og bibliotek-ny-sort.html med innholdet ferdig skrevet,
// så de virker uten JavaScript. Kjøres fra roten av repoet: bun design/runde18/lag-bibliotek.js

const { readFileSync, writeFileSync } = require("node:fs")
const { join } = require("node:path")

const mappe = __dirname
for (const fil of ["bibliotek-data.js", "bibliotek-mal.js", "bibliotek-sider.js"]) {
  new Function(readFileSync(join(mappe, fil), "utf8"))()
}
const { BIB, BIBMAL: M, BIBSIDER: S } = globalThis

const t = M.lesAdresse("")
const alle = BIB.sorter(15)

const hode = `<header class="hode">
  <a class="logo" href="bibliotek.html">Blomsterkollektivet</a>
  <nav aria-label="Hovedmeny"><a href="#">Dropp</a><a href="bibliotek-ny.html" aria-current="page">Planter</a><a href="#">Bønder</a><a href="#">Min side</a></nav>
  <button type="button" class="meny"><i aria-hidden="true"></i>Meny</button>
</header>`

// Linjen nederst på mobil og arket den trekkes opp til, valgt sort-arket sitt bakteppe, og spørsmålet om
// informasjonskapsler som en liten pille. Skriptet viser dem. Uten skript står filtrene som lenker øverst.
const bunn = (side) => `${side === "oversikt" ? `<div class="arkbak" data-lukkark hidden></div>
<section class="filterark" id="ark" aria-labelledby="linjetekst">
  <button type="button" class="arklinje" id="arklinje" aria-expanded="false" aria-controls="arkinnhold" data-arklinje><span class="grep" aria-hidden="true"></span><span class="lt" id="linjetekst">${M.linjetekst(alle, t)}</span><span class="pilopp" aria-hidden="true"></span></button>
  <div class="arkinnhold" id="arkinnhold"></div>
</section>` : ""}
<div class="bakteppe" data-lukkvalg hidden></div>
<div class="kapsel" id="kapsel" hidden>
  <button type="button" class="kapselpille" aria-expanded="false" aria-controls="kapselkort" data-kapsel><i aria-hidden="true"></i>Informasjonskapsler?</button>
  <section class="kapselkort" id="kapselkort" aria-labelledby="kapseltittel" hidden>
    <h2 id="kapseltittel">Informasjonskapsler</h2>
    <p>Vi vil se hvordan butikken brukes, så vi kan gjøre den bedre. Sier du ja, lagrer vi en informasjonskapsel som kjenner igjen nettleseren din. Sier du nei, måler vi besøket uten å lagre noe hos deg.</p>
    <div><button type="button" class="knapp" data-kapselsvar="ja">Ja, det er greit</button><button type="button" class="knapp" data-kapselsvar="nei">Nei takk</button></div>
  </section>
</div>`

const styring = (side) => `<div class="styring" role="region" aria-label="Styring for skissen">
  <b>Runde 18</b>
  <span class="sgruppe">Sorter <a href="?" data-antall="15">15</a><a href="?antall=60" data-antall="60">60</a><a href="?antall=300" data-antall="300">300</a></span>
  <span class="sgruppe">Filtre <a href="?" data-filtre="alle">med nye ◇</a><a href="?filtre=idag" data-filtre="idag">bare i dag</a></span>
  <span class="sgruppe">Slekten <a href="?" data-enart="0">to arter ◇</a><a href="?enart=1" data-enart="1">én art</a></span>
  <span class="sgruppe"><button type="button" data-kapseligjen>Spør om informasjonskapsler igjen</button></span>
  <span class="sgruppe">Side <a href="bibliotek-ny.html"${side === "oversikt" ? " aria-current=\"page\"" : ""}>Oversikt</a><a href="bibliotek-ny-slekt.html"${side === "slekt" ? " aria-current=\"page\"" : ""}>Slekt</a><a href="bibliotek-ny-sort.html?sort=banana-scoop"${side === "sort" ? " aria-current=\"page\"" : ""}>Sort</a></span>
  <a href="bibliotek.html">Inngangen</a>
</div>`

const dok = ({ side, tittel, kropp }) => `<!doctype html>
<html lang="nb" data-side="${side}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${tittel}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gloock&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="bibliotek.css">
<!-- Laget av lag-bibliotek.js. Adressen: ?visning=hoder|foto, ?antall=60|300, ?filtre=idag, ?enart=1, ?rolig=1, ?ren=1 (uten styringen), ?kapsel=1. -->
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
${styring(side)}
${hode}
<main id="innhold">
${kropp}
</main>
${bunn(side)}
</body>
</html>
`

const oversikt = `<div class="bredde topp1"><h1>Plantebiblioteket</h1><p class="antall" id="antall" role="status">${M.antallTekst(alle.length, alle.length)}</p>${M.bryter(t)}${M.sok(t)}</div>
<div class="filterlinje"><div class="bredde" id="filtre">${M.filtre(alle, t)}</div></div>
<div class="bredde flere" id="flere" hidden><div class="flereinn" id="flereinn">${M.flere(alle, t)}</div></div>
<div class="bredde" id="valgte">${M.valgte(t)}</div>
<div class="bredde scene" id="scene"><div id="treff">${M.treffliste(alle, t)}</div><aside class="panel" id="panel" aria-labelledby="dnavn" hidden></aside></div>
<p class="bredde kreditt">Foto: Danziger</p>`

writeFileSync(join(mappe, "bibliotek-ny.html"), dok({ side: "oversikt", tittel: "Plantebiblioteket · runde 18", kropp: oversikt }))
writeFileSync(join(mappe, "bibliotek-ny-slekt.html"), dok({ side: "slekt", tittel: "Scabiosa · Plantebiblioteket · runde 18", kropp: S.slekt(t, alle) }))
writeFileSync(join(mappe, "bibliotek-ny-sort.html"), dok({ side: "sort", tittel: "Banana Scoop · Plantebiblioteket · runde 18", kropp: `<div id="side">${S.sort(alle[0], t, alle)}</div>` }))
console.log("Laget 3 sider")

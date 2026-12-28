// Lager dropp-ny.html med standardtilstanden skrevet inn (5 dropp, toppen middels, hodene som rad, KI-merket skjult, den flytende
// knappen, bildet i kortene, ingen synlig overskrift), så siden virker uten skript.
// Kjør fra roten av repoet: bun design/runde17/dropp-ny-lag.js
// Markeringen kommer fra dropp-ny-mal.js, den samme som dropp-ny.js bruker i nettleseren.

import { writeFileSync } from "node:fs"
import { join } from "node:path"

const MAPPE = import.meta.dir
await import(join(MAPPE, "dropp-ny-farger.js"))
await import(join(MAPPE, "dropp-ny-data.js"))
await import(join(MAPPE, "dropp-ny-mal.js"))
const D = globalThis.DROPPDATA
const M = globalThis.DROPPMAL

const t = M.lesAdresse("")
const alle = D.droppene(t.tilstand, t.antall, t.apne)
const liste = M.treff(alle, t)

// Rotstrekene i den første pluggen, fra pluggene.tsx. Skriptet tegner dem én og én.
const ROTTER = [
  "M113 301 C108 332 79 319 76 347 S48 360 40 379",
  "M76 348 Q64 346 60 336",
  "M93 325 Q86 322 82 313",
  "M172 303 C182 326 203 322 202 343 S228 365 224 380",
  "M202 341 Q218 341 222 330",
  "M191 325 Q201 323 203 314",
  "M128 365 Q147 380 141 406",
  "M141 393 Q153 398 160 393",
  "M-40 271 Q-26 317 50 308",
  "M34 299 L52 308 38 320",
]

// PLUGGENE, som pluggene.tsx i butikken. Tekstene er kortet ned fra dropp.plugg.
const pluggene = `<section class="plugg" id="plugg" aria-labelledby="plugg-tittel">
  <div class="scene">
    <header class="pluggtopp">
      <h2 id="plugg-tittel">Hva er en plugg?</h2>
      <p>Et dropp er pluggplanter fra én bonde. Du bestiller nå, og får alt samlet når det er tid for å plante.</p>
    </header>
    <ol class="pluggrad" id="pluggrad">
      <li>
        <figure class="motiv">
          <img class="foto" src="assets/plugg/01.webp" alt="Liten plugg med synlige røtter under jordklumpen" width="1086" height="1448">
          <img class="strek" src="assets/plugg/01.svg" alt="">
          <svg class="dekor" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 440" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
            <g transform="translate(70 12)">${ROTTER.map((d) => `<path pathLength="1" stroke-dasharray="1 1" d="${d}"/>`).join("")}</g>
          </svg>
        </figure>
        <b>En ung plante med egen rotklump</b>
        <span>Bonden har drevet den fram i brett.</span>
      </li>
      <li>
        <figure class="motiv">
          <img class="foto" src="assets/plugg/02.webp" alt="Plugg med brede blader over en tegnet plantegrop" width="1086" height="1448">
          <img class="strek" src="assets/plugg/02.svg" alt="">
          <svg class="dekor" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 440" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">
            <g id="spade">
              <path d="M310 330 Q312 312 341 275 C347 267 352 280 360 275 L371 258 Q369 254 375 249 C383 239 394 207 407 203 C418 199 429 208 424 220 C419 232 398 241 390 255 Q390 265 383 266 L374 281 Q370 288 384 291 Q392 293 386 300 L365 320"/>
              <path stroke-width="2.3" d="M371 258 Q379 257 383 266 M374 251 Q384 249 390 258 M409 215 c5 -8 12 -2 5 3 c-4 3 -8 0 -5 -3Z"/>
              <path fill="currentColor" stroke="none" d="M391 239 Q413 225 420 212 Q419 224 391 239 M355 280 Q337 305 326 314 Q346 288 348 283Z M366 286 Q351 295 340 314 Q354 301 366 286 M376 296 Q372 305 360 312Z M371 260 Q357 283 354 287 Q364 280 371 260"/>
            </g>
            <g id="jord">
              <path d="M12 339 Q28 337 40 338 Q44 331 55 333 C58 323 68 321 75 325 Q80 312 93 317 C103 302 119 315 120 323 Q133 320 138 335 Q145 335 149 352 C158 388 164 395 210 397 C264 401 282 390 290 360 Q294 334 307 334 Q317 325 329 328 C331 318 339 315 348 319 C352 307 367 309 372 322 Q384 321 390 332 Q400 329 405 337 Q414 338 429 338"/>
              <path stroke-width="2.1" d="M75 325 Q82 328 83 332 M93 317 Q98 318 99 322 M348 319 Q352 321 353 324 M358 333 q8 -10 16 0Z M100 336 q9 -13 18 -1Z M58 346 q4 -7 9 0 Z M308 351 q5 -8 10 -1Z"/>
              <path stroke="none" fill="currentColor" d="M12 339 Q46 336 72 339 Q32 341 12 339 M127 339 Q145 337 145 354 Q138 340 127 339 M140 359 Q145 377 158 389 Q142 379 140 359 M158 395 Q171 406 205 405 Q177 402 158 395 M231 407 Q263 401 277 395 Q267 405 231 407 M287 385 Q299 372 301 352 Q304 374 287 385 M373 339 Q393 334 423 338Z M86 359 q7 -6 11 1 q-8 3 -11 -1 M329 367 q4 -8 9 -4 q-1 4 -9 4 M377 349 q3 -5 7 0Z"/>
            </g>
          </svg>
        </figure>
        <b>Rett i jorda</b>
        <span>Plant den ut når frosten er over.</span>
      </li>
      <li>
        <figure class="motiv">
          <img class="foto" src="assets/plugg/03.webp" alt="Grønn plugg omgitt av små tegnede blomster" width="1086" height="1448">
          <img class="strek" src="assets/plugg/03.svg" alt="">
          <img class="blom blom-1" src="assets/plugg/blomst-1.svg" alt="">
          <img class="blom blom-2" src="assets/plugg/blomst-2.svg" alt="">
          <img class="blom blom-3" src="assets/plugg/blomst-3.svg" alt="">
        </figure>
        <b>Blomstrer tidligere</b>
        <span>Flere ukers forsprang på frø du sår ute.</span>
      </li>
    </ol>
  </div>
</section>`

const side = `<!doctype html>
<html lang="nb" data-topp="${t.topp}" data-hjelp="${t.hjelp}" data-hoder="${t.hoder}" data-ki="${t.ki}" data-kortbilde="${t.kortbilde}" data-toppfarge="${t.toppfarge}" data-radfarge="${t.radfarge}" data-knapp="${t.knapp}" data-knapptekst="${t.knapptekst}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Runde 17 · Alle dropp</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gloock&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/maplibre/maplibre-gl.css">
<link rel="stylesheet" href="dropp-ny.css">
<script>
  // Før siden tegnes: JavaScript finnes, og toppen, hjelpen og bevegelsen fra adressen, så ingenting hopper.
  (function () {
    var rot = document.documentElement
    var sok = new URLSearchParams(location.search)
    rot.classList.add("js")
    if (["stor", "middels", "lav"].indexOf(sok.get("topp")) >= 0) rot.dataset.topp = sok.get("topp")
    if (sok.get("hjelp") === "lenke") rot.dataset.hjelp = "lenke"
    if (["halv", "felt", "av"].indexOf(sok.get("kortbilde")) >= 0) rot.dataset.kortbilde = sok.get("kortbilde")
    if (sok.get("toppfarge") === "bilde") rot.dataset.toppfarge = "bilde"
    if (sok.get("radfarge") === "pa") rot.dataset.radfarge = "pa"
    if (["linje", "lett", "fylt", "bred"].indexOf(sok.get("knapp")) >= 0) rot.dataset.knapp = sok.get("knapp")
    if (["se-alt", "se-alle", "ga-til"].indexOf(sok.get("knapptekst")) >= 0) rot.dataset.knapptekst = sok.get("knapptekst")
    if (["av", "rad", "klynge"].indexOf(sok.get("hoder")) >= 0) rot.dataset.hoder = sok.get("hoder")
    if (sok.get("ki") === "vis") rot.dataset.ki = "vis"
    if (sok.get("kapsel") === "1") rot.classList.add("kapsel")
    if (sok.get("rolig") === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches) rot.classList.add("rolig")
  })()
</script>
</head>
<body>
<a class="hopplenke" href="#innhold">Til droppene</a>
<header class="hode">
  <a class="logo" href="dropp.html">Blomsterkollektivet</a>
  <button class="menyknapp" type="button"><span class="menystrek" aria-hidden="true"></span>Meny</button>
  <nav aria-label="Hovedmeny"><a href="#" aria-current="page">Dropp</a><a href="#">Planter</a><a href="#">Bønder</a><a href="#">Min side</a></nav>
</header>

<main class="alledropp">
  <div class="bredde linje" id="linje">
${M.linje(alle, liste, t)}
  </div>
  <div class="bredde" id="innhold">
${M.innhold(alle, liste, t)}
  </div>
${pluggene}
</main>

<footer class="bunn">
  <span class="logo">Blomsterkollektivet</span>
  <a href="#">hei@blomsterkollektivet.no</a>
  <a href="#">Om oss</a>
  <a href="#">For bønder</a>
</footer>

<nav class="styring" id="styring" aria-label="Styring for skissen">
${M.styring(t)}
</nav>

<a class="flytende" href="#plugg"><img src="assets/plugg/03.webp" alt="">Hva er en plugg?</a>
<div class="kapselpille" role="region" aria-label="Informasjonskapsler">Informasjonskapsler? <b>Svar</b></div>
<div class="mobillinje" id="mobillinje"></div>
<div class="bakteppe" aria-hidden="true"></div>
<div class="ark" id="ark" role="dialog" aria-modal="true" aria-labelledby="ark-tittel" hidden>
  <div class="arkhode"><i class="grep" aria-hidden="true"></i><h2 id="ark-tittel">Filtre</h2><button type="button" class="lukk" aria-label="Skjul filtrene">×</button></div>
  <div class="arkinnhold" id="arkinnhold"></div>
  <div class="arkfot" id="arkfot"></div>
</div>

<dialog class="kartdialog" id="kart" aria-labelledby="kart-tittel">
  <div class="karthode"><div><h2 id="kart-tittel">Droppene på kartet</h2><p id="kart-tall"></p></div><button type="button" class="lukk" aria-label="Lukk kartet">×</button></div>
  <ul class="kartliste" id="kartliste" aria-label="Stedene"></ul>
  <div class="kartflate" id="kartflate"></div>
  <div class="kartfot" id="kartfot"></div>
</dialog>

<script src="dropp-ny-farger.js"></script>
<script src="dropp-ny-data.js"></script>
<script src="dropp-ny-mal.js"></script>
<script src="dropp-ny.js"></script>
</body>
</html>
`

writeFileSync(join(MAPPE, "dropp-ny.html"), side)
console.log("Laget dropp-ny.html")

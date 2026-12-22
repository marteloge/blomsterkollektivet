// Runde 13, anbefalingen, fjerde utgave: forsiden. Alt innhold står i HTML-en.
// Skriptet lar blomstene i toppen falle ut, bytter modus, og gjør søket, Følg, fanene og forespørselen levende.
// Menyen, brettene, påmeldingen og skissemerket står i felles.js, som lastes først. Ingenting sendes noe sted i skissen.
{
  const rot = document.documentElement;
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];

  // Fristen i et åpent dropp er satt inn av felles.js.
  const frist = $("[data-frist]").textContent;

  // TOPPEN, som på dagens forside (fra blaatrykk/index.html): innholdet står fast mot skjermen mens siden ruller over det.
  // --rull går fra 0 til 1 mens man ruller forbi, og stilarket bruker tallet til å la blomstene falle ut én og én.
  // De er helt ute når tre firedeler av toppen er rullet forbi. Da kommer linjen med kapitlene fram (.forbi).
  const toppen = $("#toppen"), fast = $("#fast"), lag = $("#lag");
  if (!rolig) {
    rot.classList.add("fester");
    let venter = false;
    const oppdater = () => {
      venter = false;
      const rull = Math.min(1, Math.max(0, scrollY / (toppen.offsetHeight * .75)));
      rot.style.setProperty("--rull", rull.toFixed(3));
      fast.classList.toggle("ute", rull >= 1);
      fast.classList.toggle("falmet", rull > .4); // teksten er usynlig, så lenkene i den skal ikke kunne trykkes
      rot.classList.toggle("forbi", rull >= 1);
    };
    addEventListener("scroll", () => { if (!venter) { venter = true; requestAnimationFrame(oppdater); } }, { passive: true });
    addEventListener("resize", oppdater);
    oppdater();
  }
  // Overskriften står i en smal spalte mellom tegningene. Er det lengste ordet for bredt, krympes den til det får plass.
  const tittel = $(".midt h1");
  const tilpass = () => {
    tittel.style.fontSize = "";
    let s = parseFloat(getComputedStyle(tittel).fontSize);
    while (tittel.scrollWidth > tittel.clientWidth + 1 && s > 26) { s -= 1; tittel.style.fontSize = `${s}px`; }
  };
  addEventListener("resize", tilpass);
  document.fonts.ready.then(tilpass);

  // MODUS: hage (standard) eller bonde (?for=bonde). Begge står i HTML-en, og stilarket viser den ene.
  // De to sidene har det blå feltet og bunnen felles, og resten hver for seg.
  // Står leseren i et felles kapittel, holdes det på samme sted når siden bytter. Ellers begynner den andre siden fra første kapittel.
  const kapitler = $("#kapitler");
  const melding = $("#modusmelding");
  let rortHvem = false; // har leseren selv valgt jobb eller hobby, lar vi valget stå
  // Ankeret er den første overskriften eller blokken som står i vinduet like under linjen og finnes i begge modusene.
  const fellesAnker = () => {
    const linje = Math.max(0, kapitler.getBoundingClientRect().bottom);
    let best = null, topp = Infinity;
    for (const e of $$("main h2, main h3, main section > .bredde > *, main section > .bredde > * > *")) {
      if (!e.offsetParent || e.closest("[data-les]")) continue;
      const t = e.getBoundingClientRect().top;
      if (t >= linje && t < innerHeight && t < topp) { best = e; topp = t; }
    }
    return best;
  };
  const settHvem = modus => {
    if (rortHvem) return;
    $$(".hvem input[value]").forEach(i => { i.checked = i.value === (modus === "bonde" ? "jobb" : "hobby"); });
  };
  const settModus = (modus, fra) => {
    const bonde = modus === "bonde";
    if (bonde === rot.classList.contains("les-bonde")) return;
    // I toppen står man stille uansett. Lenger ned låses siden mot det felles kapitlet man står i, eller begynner på første kapittel.
    const start = $("main").offsetTop;
    const anker = scrollY > 4 ? fellesAnker() : null;
    const for_ = anker?.getBoundingClientRect().top;
    rot.classList.toggle("les-bonde", bonde);
    tilpass();
    if (anker) scrollBy({ top: anker.getBoundingClientRect().top - for_, behavior: "instant" });
    else if (scrollY > start) scrollTo({ top: start, behavior: "instant" });
    merk(lest);
    // Tegningene i toppen rasler når siden bytter.
    if (!rolig) { lag.classList.remove("rasler"); void lag.offsetWidth; lag.classList.add("rasler"); }
    $$(".velger [data-velg]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.velg === modus)));
    settHvem(modus);
    // Adressen følger valget, og tar med seg tilstanden.
    const s = new URLSearchParams(location.search);
    if (bonde) s.set("for", "bonde"); else s.delete("for");
    const q = s.toString();
    history.replaceState(null, "", `${location.pathname}${q ? `?${q}` : ""}${location.hash}`);
    melding.textContent = bonde ? "Siden viser nå det blomsterbønder får." : "Siden viser nå det du med hage får.";
  };
  $$("[data-velg]").forEach(b => b.addEventListener("click", () => {
    settModus(b.dataset.velg, b);
    // Knappen nederst («Vis siden for blomsterbønder») forsvinner i bondemodus. Fokus går til knappen som står der i stedet.
    if (!b.closest(".velger")) $("#forbonder .knapprad .knapp:not([data-les='hage'])")?.focus({ preventScroll: true });
  }));
  if (rot.classList.contains("les-bonde")) {
    $$(".velger [data-velg]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.velg === "bonde")));
    settHvem("bonde");
  }
  $$(".hvem input").forEach(i => i.addEventListener("change", () => { rortHvem = true; }));

  // KAPITLENE: lenken til kapitlet man leser, er understreket. På mobil står navnet på det alene (#naa).
  // Hver modus har sine lenker. Finnes ikke kapitlet i modusen (rett etter et bytte), står navnet på det første.
  const lenker = $$(".kapittelrull a"), rull = $(".kapittelrull"), naa = $("#naa");
  let lest = rot.classList.contains("les-bonde") ? "hvorfor" : "planter";
  function merk(id) {
    lest = id;
    const mine = lenker.filter(a => a.dataset.les === (rot.classList.contains("les-bonde") ? "bonde" : "hage"));
    const her = mine.find(a => a.getAttribute("href") === `#${id}`);
    lenker.forEach(a => { a.classList.toggle("aktiv", a === her); if (a === her) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    const vis = her || mine[0];
    naa.textContent = vis.textContent; naa.href = vis.getAttribute("href");
    if (her) rull.scrollTo({ left: her.offsetLeft - rull.clientWidth / 2 + her.offsetWidth / 2, behavior: rolig ? "auto" : "smooth" });
  }
  merk(lest);
  const leser = new IntersectionObserver(t => t.forEach(x => { if (x.isIntersecting) merk(x.target.id); }), { rootMargin: "-40% 0px -55% 0px" });
  $$(".kapittel").forEach(k => leser.observe(k));

  // BLOMSTENE. Listen i HTML-en er sortene. Her står det som trengs til søket og kortet: art, fargegrupper og hvem som dyrker den.
  // Scoop-sortene og fargene er fra plantebiblioteket (apps/backend/src/scripts/legg-inn-scoop.ts).
  // Hvem som dyrker sortene, er eksempler: Scoop og sommerblomstene hos Blomster i Byen, det som blomstrer sent hos Blom i vase, og kosmos hos begge.
  // Det som virker i dag, er søket og sortene.
  const ART = {
    skabiosa: ["Scabiosa atropurpurea", "sørgeskabiosa", "skabiosa scabiosa scoop"],
    kosmos: ["Cosmos bipinnatus", "kosmos", "cosmos"],
    zinnia: ["Zinnia elegans", "zinnia", ""],
    ringblomst: ["Calendula officinalis", "ringblomst", "calendula"],
    solhatt: ["Rudbeckia hirta", "solhatt", "rudbeckia"],
    kornblomst: ["Centaurea cyanus", "kornblomst", "centaurea"],
    nigella: ["Nigella damascena", "jomfru i det grønne", "nigella"],
    evighet: ["Xerochrysum bracteatum", "evighetsblomst", "xerochrysum helichrysum"],
    asters: ["Callistephus chinensis", "sommerasters", "asters aster callistephus"],
    knautia: ["Knautia macedonica", "knautia", ""],
  };
  const BONDE = {
    fjola: { merke: "Blom i vase", hvem: "Fjola, Jæren", bilde: "fjola.jpg", b: 603, h: 804, fokus: "66% 46%", zoom: 3.2 },
    marte: { merke: "Blomster i Byen", hvem: "Marte, Stavanger", bilde: "marte.jpg", b: 2160, h: 1212, fokus: "47% 32%", zoom: 1.7 },
  };
  // [art, fargegrupper, bønder]
  const M = ["marte"], F = ["fjola"], MF = ["marte", "fjola"];
  const SORT = {
    "focal-white": ["skabiosa", "hvit", M], "bonbon-french-vanilla": ["skabiosa", "hvit rosa", M], banana: ["skabiosa", "gul", M], marshmallow: ["skabiosa", "rosa hvit", M],
    candy: ["skabiosa", "rosa", M], "focal-popsicle": ["skabiosa", "rosa", M], "hoop-strawberry": ["skabiosa", "rosa hvit", M], "bonbon-punch": ["skabiosa", "rosa hvit", M],
    "raspberry-ripple": ["skabiosa", "rod", M], "red-velvet": ["skabiosa", "lilla", M], "sweet-cherry": ["skabiosa", "lilla", M], lavender: ["skabiosa", "lilla", M], "bonbon-sweetness": ["skabiosa", "lilla", M],
    purity: ["kosmos", "hvit", MF], sensation: ["kosmos", "rosa", MF], "zinnia-queen": ["zinnia", "rod", M], "zinnia-korall": ["zinnia", "gul rosa", M],
    ringblomst: ["ringblomst", "gul", M], kornblomst: ["kornblomst", "bla", M], nigella: ["nigella", "bla", F], "nigella-hvit": ["nigella", "hvit", F],
    solhatt: ["solhatt", "gul", F], evighet: ["evighet", "rosa", F], "asters-lilla": ["asters", "lilla", F], "asters-rod": ["asters", "rod", F], knautia: ["knautia", "rod", F],
  };
  const FARGEORD = { hvit: "hvit", gul: "gul oransje", rosa: "rosa", rod: "rød", lilla: "lilla", bla: "blå" };
  // Søket sammenligner uten store bokstaver og aksenter, og med æ, ø og å skrevet om, så «rod» finner «rød».
  const norm = s => s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const treffknapper = $$(".treff");
  const sorter = treffknapper.map(knapp => {
    const id = knapp.dataset.id, [art, grupper, bonder] = SORT[id];
    const navn = $("b", knapp).textContent, farge = $("span", knapp).textContent;
    const ord = norm([navn, farge, grupper.split(" ").map(g => FARGEORD[g]).join(" "), ...ART[art], ...bonder.map(b => `${BONDE[b].merke} ${BONDE[b].hvem}`)].join(" ")).split(/[^a-z0-9]+/).filter(Boolean);
    return { id, knapp, li: knapp.parentElement, grupper: grupper.split(" "), bonder, navn, farge, ord, bilde: $("img", knapp) };
  });
  // Avstand mellom to ord (Levenshtein), for skrivefeil. Brukes bare når ingenting passer direkte.
  const avstand = (a, b) => {
    const d = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let forrige = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, forrige + (a[i - 1] === b[j - 1] ? 0 : 1)); forrige = t; }
    }
    return d[b.length];
  };
  const passer = (s, ordene, slakk) => ordene.every(q => s.ord.some(w => w.startsWith(q) || (q.length > 3 && w.includes(q)) ||
    (slakk && q.length >= 4 && Math.min(avstand(q, w), avstand(q, w.slice(0, q.length))) <= (q.length >= 7 ? 2 : 1))));
  const sokefelt = $("#sokeord"), antall = $("#antall"), ingen = $("#ingentreff"), liste = $("#treffliste"), kort = $("#sortkort");
  let farge = "", valgt = "candy";
  const portrett = b => `<span class="ansikt"><img src="../../assets/folk/${b.bilde}" alt="" width="${b.b}" height="${b.h}" style="--fokus:${b.fokus};--zoom:${b.zoom}"></span>`;
  // Hvilket dropp en sort er i, leses fra droppkortene lenger ned på siden. Lenken går dit kortet går: til siden til droppet.
  const IDROPP = {};
  $$(".dkort").forEach(k => {
    const href = $$(".droppfot a", k).find(a => getComputedStyle(a).display !== "none").getAttribute("href");
    $$(".sorthoder [data-id]", k).forEach(h => { IDROPP[h.dataset.id] = { navn: $("h3", k).textContent, href }; });
  });
  // Kortet svarer på hvem som dyrker blomsten: én rad per bonde, og raden går til siden hennes.
  const visSort = id => {
    const s = sorter.find(x => x.id === id);
    if (!s) return;
    valgt = id;
    treffknapper.forEach(k => k.setAttribute("aria-pressed", String(k.dataset.id === id)));
    const dropp = IDROPP[id];
    const idropp = !dropp ? "" : `<p class="sortneste"><a class="pil" href="${dropp.href}">${dropp.navn === "Scoop" && rot.classList.contains("apent") ? `I droppet Scoop, bestill innen ${frist}` : `Kommer i droppet ${dropp.navn}`}</a></p>`;
    kort.innerHTML = `
      <img class="sortbilde" src="${s.bilde.getAttribute("src")}" alt="${s.navn}, ${s.farge}" width="${s.bilde.getAttribute("width")}" height="${s.bilde.getAttribute("height")}">
      <h3>${s.navn}</h3>
      <p class="sortom">${s.farge[0].toUpperCase() + s.farge.slice(1)}</p>
      <p class="dyrkes">Dyrkes av</p>
      <ul class="dyrkere">${s.bonder.map(b => `<li><a class="pil" href="../../blaatrykk/bonde.html">${portrett(BONDE[b])}<span><b>${BONDE[b].merke}</b>${BONDE[b].hvem}</span></a></li>`).join("")}</ul>
      ${idropp}`;
  };
  const sok = () => {
    const ordene = norm(sokefelt.value).split(/[^a-z0-9]+/).filter(Boolean);
    const iFarge = s => !farge || s.grupper.includes(farge);
    let treff = sorter.filter(s => iFarge(s) && passer(s, ordene, false));
    let ligner = false;
    if (!treff.length && ordene.length) { treff = sorter.filter(s => iFarge(s) && passer(s, ordene, true)); ligner = treff.length > 0; }
    sorter.forEach(s => { s.li.hidden = !treff.includes(s); });
    ingen.hidden = treff.length > 0;
    liste.hidden = !treff.length;
    $("#ordet").textContent = sokefelt.value.trim() || FARGEORD[farge] || "";
    antall.textContent = treff.length ? `${treff.length} ${treff.length === 1 ? "sort" : "sorter"}${ligner ? `, som ligner på «${sokefelt.value.trim()}»` : ""}` : "Ingen treff";
    if (treff.length && !treff.some(s => s.id === valgt)) visSort(treff[0].id);
    return treff;
  };
  sokefelt.addEventListener("input", sok);
  $("#sok").addEventListener("submit", e => {
    e.preventDefault();
    const treff = sok();
    if (treff.length) { visSort(treff[0].id); if (innerWidth <= 900) kort.scrollIntoView({ block: "nearest", behavior: rolig ? "auto" : "smooth" }); }
  });
  $$(".farger button").forEach(b => b.addEventListener("click", () => {
    farge = b.dataset.farge;
    $$(".farger button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    sok();
  }));
  $$("[data-forslag]").forEach(b => b.addEventListener("click", () => {
    sokefelt.value = b.dataset.forslag;
    farge = ""; $$(".farger button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.farge === "")));
    sok(); sokefelt.focus();
  }));
  treffknapper.forEach(k => k.addEventListener("click", () => {
    visSort(k.dataset.id);
    // På mobil står kortet under listen. Det rulles fram bare hvis det ikke synes.
    const r = kort.getBoundingClientRect();
    if (innerWidth <= 900 && (r.top > innerHeight - 120 || r.bottom < 60)) kort.scrollIntoView({ block: "nearest", behavior: rolig ? "auto" : "smooth" });
  }));
  visSort(valgt);

  // FØLG EN BONDE (fra løp B). Bare e-post, ingen konto. Første gang skrives adressen inn. Etter det holder ett trykk for å følge en bonde til.
  // Tilstanden deles med kapitlet «Følg»: der står hvem du følger, og e-posten der går til samme adresse.
  const FOLGBONDE = { marte: { navn: "Blomster i Byen", hun: "Marte", fane: "apner" }, fjola: { navn: "Blom i vase", hun: "Fjola", fane: "kurs" } };
  const folg = { epost: null, bonder: new Set() };
  const IKON_KLOKKE = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 14V9a5 5 0 0 1 10 0v5l1.5 2h-13Z"/><path d="M8.3 17.5a1.9 1.9 0 0 0 3.4 0"/></svg>`;
  const IKON_HAKE = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="m6.5 10.2 2.4 2.4 4.6-5"/></svg>`;
  const vask = s => s.replace(/[<>&"]/g, "");
  const folgbokser = $$(".folgboks[data-bonde]");
  folgbokser.forEach((boks, i) => {
    const b = FOLGBONDE[boks.dataset.bonde], id = `folg${i}`;
    boks.innerHTML = `
      <button type="button" class="folgknapp" aria-expanded="false" aria-controls="${id}-skjema" aria-label="Følg ${b.navn}">${IKON_KLOKKE}Følg</button>
      <form class="folgskjema" id="${id}-skjema" novalidate hidden>
        <label class="skjult" for="${id}-epost">E-postadressen din, for å følge ${b.navn}</label>
        <input type="email" id="${id}-epost" placeholder="E-postadressen din" autocomplete="email" aria-describedby="${id}-feil">
        <button class="knapp">Følg</button>
        <p class="feil" id="${id}-feil" aria-live="polite"></p>
        <p class="liten">Ingen konto. Du melder deg av med ett trykk.</p>
      </form>
      <div class="folger" tabindex="-1" role="status" hidden></div>`;
    const knapp = $(".folgknapp", boks), skjema = $("form", boks), felt = $("input", skjema), feil = $(".feil", skjema);
    knapp.addEventListener("click", () => {
      if (folg.epost) return folgBonde(boks);
      boks.dataset.apen = "";
      tegnFolg();
      felt.focus();
    });
    skjema.addEventListener("submit", e => {
      e.preventDefault();
      const v = felt.value.trim();
      const melding = !v ? "Skriv e-postadressen din." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Adressen ser ikke riktig ut. Sjekk at den har @ og et domene." : "";
      feil.textContent = melding;
      felt.setAttribute("aria-invalid", String(!!melding));
      if (melding) return felt.focus();
      folg.epost = v;
      folgBonde(boks);
    });
    // Escape lukker feltet og gir knappen tilbake.
    felt.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); delete boks.dataset.apen; tegnFolg(); knapp.focus(); } });
    boks.addEventListener("click", e => {
      if (e.target.closest(".slutt-folg")) { folg.bonder.delete(boks.dataset.bonde); tegnFolg(); knapp.focus(); }
      const se = e.target.closest("[data-se-fane]");
      if (se) $(`#fane-${se.dataset.seFane}`)?.click();
    });
  });
  function folgBonde(boks) {
    folg.bonder.add(boks.dataset.bonde);
    folgbokser.forEach(f => delete f.dataset.apen);
    tegnFolg(boks);
    const s = $(".folger", boks);
    if (!rolig) { s.classList.remove("ny"); void s.offsetWidth; s.classList.add("ny"); }
    s.focus({ preventScroll: true });
  }
  function tegnFolg(ny) {
    folgbokser.forEach(boks => {
      const id = boks.dataset.bonde, b = FOLGBONDE[id], folger = folg.bonder.has(id);
      const knapp = $(".folgknapp", boks), skjema = $("form", boks), s = $(".folger", boks);
      knapp.hidden = folger || "apen" in boks.dataset;
      knapp.setAttribute("aria-expanded", String("apen" in boks.dataset));
      skjema.hidden = folger || !("apen" in boks.dataset);
      s.hidden = !folger;
      if (folger && (boks === ny || !s.innerHTML)) {
        s.innerHTML = `${IKON_HAKE}<span>Du følger ${b.navn}. Vi sier fra til <b>${vask(folg.epost)}</b> når ${b.hun} åpner noe nytt.</span>
          <span class="valg"><a href="#folg" data-se-fane="${b.fane}">Se e-posten du får</a><button type="button" class="slutt-folg">Angre</button></span>`;
      }
      if (!folger) s.innerHTML = "";
    });
    // Kapitlet «Følg»: hvem du følger, og adressen e-posten går til.
    const navn = [...folg.bonder].map(id => FOLGBONDE[id].navn);
    const status = $("#folgstatus");
    status.hidden = !navn.length;
    if (navn.length) status.innerHTML = `Du følger ${navn.join(" og ")}. E-postene går til <b>${vask(folg.epost)}</b>.`;
    $("#epost-tilrad").hidden = !folg.epost;
    $("#epost-til").textContent = folg.epost || "";
  }
  tegnFolg();

  // FØLG: tre e-poster. Fanene bytter emne, avsender og innhold. Piltastene flytter mellom fanene.
  const fjola = BONDE.fjola, marte = BONDE.marte;
  const fraLinje = b => `<p class="epost-logo">Blomsterkollektivet</p><p class="epost-fra">${portrett(b)}<span><b>${b.merke}</b>${b.hvem}</span></p>`;
  const EPOST = {
    apner: { fra: marte, emne: "Scoop er åpent hos Blomster i Byen", kropp: $("#epost-kropp").innerHTML },
    frist: { fra: marte, emne: "Tre dager igjen av Scoop", kropp: `${fraLinje(marte)}
      <div class="epost-stor"><b>3</b><span>dager igjen.<br>Fristen er ${frist}.</span></div>
      <h3>Siste dager for Scoop</h3>
      <p>Etter fristen kan du ikke bestille fra Scoop før neste gang Marte åpner. Har du bestilt, kan du se bort fra denne.</p>
      <span class="epost-knapp">Se droppet</span>` },
    kurs: { fra: fjola, emne: "Nytt kurs hos Blom i vase", kropp: `${fraLinje(fjola)}
      <img class="epost-bilde" src="../assets/gard/kurs-bord.jpg" alt="" width="933" height="1400">
      <h3>Fra plugg til bukett</h3>
      <p>Fjola viser hvordan du dyrker og binder sommerblomster til bukett. Du tar med deg buketten hjem.</p>
      <dl class="epost-tall"><div><dt>Når</dt><dd>Lørdag 24. april, kl. 11</dd></div></dl>
      <span class="epost-knapp">Se kurset</span>` },
  };
  const faner = $$("[data-epost]"), epostkort = $("#epostkort"), kropp = $("#epost-kropp");
  const visEpost = fane => {
    const e = EPOST[fane.dataset.epost];
    faner.forEach(f => { const her = f === fane; f.setAttribute("aria-selected", String(her)); f.tabIndex = her ? 0 : -1; });
    epostkort.setAttribute("aria-labelledby", fane.id);
    $("#epost-emne").textContent = e.emne;
    $(".epost-hode dd b").textContent = e.fra.merke;
    $(".epost-fot").innerHTML = `Du får denne fordi du følger ${e.fra.merke}. <u>Meld meg av</u>`;
    kropp.innerHTML = e.kropp;
    kropp.classList.remove("bytter"); void kropp.offsetWidth; kropp.classList.add("bytter");
  };
  faner.forEach((f, i) => {
    f.addEventListener("click", () => visEpost(f));
    f.addEventListener("keydown", e => {
      const steg = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!steg) return;
      e.preventDefault();
      const neste = faner[(i + steg + faner.length) % faner.length];
      neste.focus(); visEpost(neste);
    });
  });

  // FORESPØRSEL: setningen nederst følger det som er valgt.
  const fs = $("#foresporsel-skjema");
  const oppsummer = () => {
    const bonder = $$("input[name=bonde]:checked", fs).map(i => i.value);
    $("#fs-bonder").textContent = bonder.length ? bonder.join(" og ") : "ingen ennå. Velg minst én bonde";
    $("#fs-anledning").textContent = $("input[name=anledning]:checked", fs).value.toLowerCase();
  };
  fs.addEventListener("change", oppsummer);
  fs.addEventListener("submit", e => e.preventDefault());
  oppsummer();

  // Innholdet glir inn første gang det kommer til syne. Bare det som ligger under vinduet når siden lastes, og ikke med mindre bevegelse.
  if (!rolig && "IntersectionObserver" in window) {
    const ser = new IntersectionObserver(t => t.forEach(x => { if (x.isIntersecting) { x.target.classList.add("synlig"); ser.unobserve(x.target); } }), { threshold: .08, rootMargin: "0px 0px -4% 0px" });
    $$(".kapittelhode, .sokefelt, .bibliotekinn, .finn, .forogetter, .lofter, .veier, .bestillinger, .ukeliste, .droppbonder, .hendelser, .snartrad, .brevinn")
      .filter(e => e.getBoundingClientRect().top > innerHeight)
      .forEach(e => { e.classList.add("glid"); ser.observe(e); });
    // PITCHEN: lappene strykes, søylene vokser og boblene i samtalen kommer, én og én, første gang de er i bildet.
    const spiller = new IntersectionObserver(t => t.forEach(x => { if (x.isIntersecting) { x.target.classList.add("spiller"); spiller.unobserve(x.target); } }), { threshold: .35 });
    $$(".lapper, .soyler, .telefon").forEach(e => spiller.observe(e));
  }
}

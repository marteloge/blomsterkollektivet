// Runde 13, anbefalingen: løp C («Alt på ett sted») med brettet fra løp A og bondekortene med Følg fra løp B.
// Alt innhold står i HTML-en. Skriptet bytter modus, gjør søket, brettet, Følg, fanene og filtrene levende,
// og tar imot påmeldingen. Ingenting sendes noe sted i skissen.
{
  const rot = document.documentElement;
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];

  // FRISTEN i et åpent dropp. Funnet på: alltid 12 dager fra i dag, som i de andre skissene.
  const DAGER = 12;
  const frist = new Date(Date.now() + DAGER * 864e5).toLocaleDateString("nb-NO", { day: "numeric", month: "long" });
  $$("[data-frist]").forEach(e => { e.textContent = frist; });
  $$("[data-dager]").forEach(e => { e.textContent = `${DAGER} dager`; });

  // MODUS: hage (standard) eller bonde (?for=bonde). Begge står i HTML-en, og stilarket viser den ene.
  // Et bytte flytter ikke leseren: overskriften nærmest linjen som står fast, holdes på samme sted. Overskriftene finnes i begge modusene.
  const kapitler = $("#kapitler");
  const melding = $("#modusmelding");
  let rortHvem = false; // har leseren selv valgt jobb eller hobby, lar vi valget stå
  // Ankeret er den første overskriften eller blokken som står i vinduet like under linjen og finnes i begge modusene.
  // Står ingen der (midt i en lang del), brukes overskriften nærmest linjen.
  const naermesteOverskrift = () => {
    const linje = Math.max(0, kapitler.getBoundingClientRect().bottom);
    let best = null, topp = Infinity;
    for (const e of $$("main h2, main h3, main .bkort, main section > .bredde > *, main section > .bredde > * > *")) {
      if (!e.offsetParent || e.closest("[data-les]")) continue;
      const t = e.getBoundingClientRect().top;
      if (t >= linje && t < innerHeight && t < topp) { best = e; topp = t; }
    }
    if (best) return best;
    let avstand = Infinity;
    for (const h of $$("main h2")) {
      const d = Math.abs(h.getBoundingClientRect().top - linje);
      if (h.offsetParent && d < avstand) { best = h; avstand = d; }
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
    // I toppen står man stille uansett. Lenger ned låses siden mot overskriften nærmest linjen.
    const anker = scrollY > 4 ? naermesteOverskrift() : null;
    const for_ = anker?.getBoundingClientRect().top;
    rot.classList.toggle("les-bonde", bonde);
    if (anker) scrollBy({ top: anker.getBoundingClientRect().top - for_, behavior: "instant" });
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

  // MENYEN på mobil: én knapp som åpner og lukker lenkene. Escape og et trykk på en lenke lukker.
  const menyknapp = $(".menyknapp"), meny = $("#hovedmeny");
  const lukkMeny = () => { meny.classList.remove("apen"); menyknapp.setAttribute("aria-expanded", "false"); };
  menyknapp.addEventListener("click", () => { const apen = meny.classList.toggle("apen"); menyknapp.setAttribute("aria-expanded", String(apen)); });
  meny.addEventListener("click", e => { if (e.target.closest("a")) lukkMeny(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && meny.classList.contains("apen")) { lukkMeny(); menyknapp.focus(); } });
  document.addEventListener("click", e => { if (!e.target.closest(".meny")) lukkMeny(); });

  // KAPITLENE: lenken til kapitlet man leser, er understreket. På mobil står navnet på det alene (#naa).
  const lenker = $$(".kapittelrull a"), rull = $(".kapittelrull"), naa = $("#naa");
  const merk = id => lenker.forEach(a => {
    const her = a.getAttribute("href") === `#${id}`;
    a.classList.toggle("aktiv", her);
    if (her) {
      a.setAttribute("aria-current", "true");
      naa.textContent = a.textContent; naa.href = `#${id}`;
      rull.scrollTo({ left: a.offsetLeft - rull.clientWidth / 2 + a.offsetWidth / 2, behavior: rolig ? "auto" : "smooth" });
    } else a.removeAttribute("aria-current");
  });
  const leser = new IntersectionObserver(t => t.forEach(x => { if (x.isIntersecting) merk(x.target.id); }), { rootMargin: "-40% 0px -55% 0px" });
  $$(".kapittel").forEach(k => leser.observe(k));

  // PLANTEBIBLIOTEKET. Listen i HTML-en er sortene. Her står det som trengs til søket og kortet: art, serie, fargegrupper og hvem som dyrker den.
  // Scoop-sortene, fargene og seriene er fra plantebiblioteket (apps/backend/src/scripts/legg-inn-scoop.ts).
  // Hvem som dyrker sortene, er eksempler: Scoop hos Blomster i Byen (bestemt for alle løpene), kosmos, zinnia, ringblomst, kornblomst og
  // jomfru i det grønne hos Blom i vase. Ingen dyrker de siste seks ennå. Det som virker i dag, er søket og sortene.
  const ART = {
    skabiosa: ["Scabiosa atropurpurea", "sørgeskabiosa", "skabiosa scabiosa"],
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
  const SERIE = {
    scoop: "Scoop: blomster på 6 til 7 cm.",
    focal: "Focal Scoop: de største blomstene, 8 til 10 cm.",
    bonbon: "Bon Bon Scoop: helt fylte og kulerunde. Slipper ikke pollen.",
    hoop: "Hoop Scoop: tofarget, 6 cm.",
  };
  const BONDE = {
    fjola: { merke: "Blom i vase", hvem: "Fjola, Jæren", bilde: "fjola.jpg", b: 603, h: 804, fokus: "66% 46%", zoom: 3.2 },
    marte: { merke: "Blomster i Byen", hvem: "Marte, Stavanger", bilde: "marte.jpg", b: 2160, h: 1212, fokus: "47% 32%", zoom: 1.7 },
  };
  // [art, serie, fargegrupper, bonde]
  const SORT = {
    "focal-white": ["skabiosa", "focal", "hvit", "marte"], "bonbon-french-vanilla": ["skabiosa", "bonbon", "hvit rosa", "marte"],
    banana: ["skabiosa", "scoop", "gul", "marte"], marshmallow: ["skabiosa", "scoop", "rosa hvit", "marte"], candy: ["skabiosa", "scoop", "rosa", "marte"],
    "focal-popsicle": ["skabiosa", "focal", "rosa", "marte"], "hoop-strawberry": ["skabiosa", "hoop", "rosa hvit", "marte"], "bonbon-punch": ["skabiosa", "bonbon", "rosa hvit", "marte"],
    "raspberry-ripple": ["skabiosa", "scoop", "rod", "marte"], "red-velvet": ["skabiosa", "scoop", "lilla", "marte"], "sweet-cherry": ["skabiosa", "scoop", "lilla", "marte"],
    lavender: ["skabiosa", "scoop", "lilla", "marte"], "bonbon-sweetness": ["skabiosa", "bonbon", "lilla", "marte"],
    purity: ["kosmos", null, "hvit", "fjola"], sensation: ["kosmos", null, "rosa", "fjola"], "zinnia-queen": ["zinnia", null, "rod", "fjola"], "zinnia-korall": ["zinnia", null, "gul rosa", "fjola"],
    ringblomst: ["ringblomst", null, "gul", "fjola"], solhatt: ["solhatt", null, "gul", null], kornblomst: ["kornblomst", null, "bla", "fjola"], nigella: ["nigella", null, "bla", "fjola"],
    "nigella-hvit": ["nigella", null, "hvit", null], evighet: ["evighet", null, "rosa", null], "asters-lilla": ["asters", null, "lilla", null], "asters-rod": ["asters", null, "rod", null], knautia: ["knautia", null, "rod", null],
  };
  const FARGEORD = { hvit: "hvit", gul: "gul oransje", rosa: "rosa", rod: "rød", lilla: "lilla", bla: "blå" };
  // Søket sammenligner uten store bokstaver og aksenter, og med æ, ø og å skrevet om, så «rod» finner «rød».
  const norm = s => s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const treffknapper = $$(".treff");
  const sorter = treffknapper.map(knapp => {
    const id = knapp.dataset.id, [art, serie, grupper, bonde] = SORT[id];
    const navn = $("b", knapp).textContent, farge = $("span", knapp).textContent;
    const ord = norm([navn, farge, grupper.split(" ").map(g => FARGEORD[g]).join(" "), ...ART[art], serie ? "scoop" : "", bonde ? `${BONDE[bonde].merke} ${BONDE[bonde].hvem}` : ""].join(" ")).split(/[^a-z0-9]+/).filter(Boolean);
    return { id, knapp, li: knapp.parentElement, art, serie, grupper: grupper.split(" "), bonde, navn, farge, ord, bilde: $("img", knapp) };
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
  const visSort = id => {
    const s = sorter.find(x => x.id === id);
    if (!s) return;
    valgt = id;
    treffknapper.forEach(k => k.setAttribute("aria-pressed", String(k.dataset.id === id)));
    const [latin, norsk] = ART[s.art], b = s.bonde && BONDE[s.bonde];
    const fargeTekst = s.farge[0].toUpperCase() + s.farge.slice(1);
    const dropp = s.serie
      ? `<a class="pil" href="#dropp">${rot.classList.contains("apent") ? `Scoop, bestill innen ${frist}` : "Scoop, åpner snart"}</a>`
      : `Ikke i noe dropp ennå.`;
    const dyrker = b
      ? `<a class="bondelenke" href="#bonder">${portrett(b)}<span><b>${b.merke}</b>${b.hvem}</span></a>`
      : `Ingen bonde har den her ennå. <span data-les="hage"><a class="pil" href="#folg">Følg sorten</a></span><span data-les="bonde"><a class="pil" href="https://blomsterkollektivet.no/konto/bli-bonde">Dyrker du den? Søk om å bli med</a></span>`;
    kort.innerHTML = `
      <img class="sortbilde" src="${s.bilde.getAttribute("src")}" alt="${s.navn}, ${s.farge}" width="${s.bilde.getAttribute("width")}" height="${s.bilde.getAttribute("height")}">
      <p class="sortart"><i>${latin}</i>, ${norsk}</p>
      <h3>${s.navn}</h3>
      <p class="sortom">${fargeTekst}.${s.serie ? ` ${SERIE[s.serie]}` : ""}</p>
      <dl class="sortlinjer">
        <div><dt>Dyrkes av</dt><dd>${dyrker}</dd></div>
        <div><dt>I dropp</dt><dd>${dropp}</dd></div>
      </dl>
      <p class="sortneste"><a class="pil" href="https://blomsterkollektivet.no/blomst">Hele plantebiblioteket</a></p>`;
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

  // FINN BØNDER: tilbudene er filter over de to bøndene som finnes, og svaret sies rett ut, også når ingen har det ennå (som i løp B).
  // Kortet «Er det deg?» står alltid. Hva hver bonde tilbyr, er eksempler.
  const TILBUD = { pluggplanter: "pluggplanter", buketter: "buketter", kurs: "kurs", selvplukk: "selvplukk", marked: "marked", "apen-hage": "åpen hage", bryllup: "bryllup og fest", gardsbutikk: "gårdsbutikk" };
  const bondetreff = $("#bondetreff"), bondekort = $$(".bondeliste > li[data-tilbud]");
  $$(".tilbud button").forEach(b => b.addEventListener("click", () => {
    const t = b.dataset.tilbud;
    $$(".tilbud button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    let n = 0;
    bondekort.forEach(li => {
      const har = !t || li.dataset.tilbud.split(" ").includes(t);
      if (har && li.hidden && !rolig) { li.classList.remove("ny"); void li.offsetWidth; li.classList.add("ny"); }
      li.hidden = !har;
      $$(".harliste li", li).forEach(m => m.classList.toggle("valgt", m.dataset.tilbud === t));
      if (har) n++;
    });
    bondetreff.textContent = !t ? "To bønder er med fra start. Flere kommer."
      : n ? `${n === 1 ? "Én bonde har" : `${n} bønder har`} ${TILBUD[t]}. Flere kommer.`
      : `Ingen av bøndene har ${TILBUD[t]} ennå. Flere kommer.`;
  }));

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

  // BRETTET (fra løp A). Ekte tall fra Scoop: 75 kr per plugg, tre og tre av samme sort, frakt 79 kr per bestilling.
  // Rabatten regnes av alle pluggene til sammen. Trinnene er tallene i skissen av droppsiden og er ikke bestemt.
  // Brettet her har åtte plasser à tre plugger. Droppsiden har plass til flere.
  const PRIS = 75, ENHET = 3, FRAKT = 79, PLASSER = 8, STIGE = [[6, .05], [12, .1]];
  const kr = n => `${n.toLocaleString("nb-NO")} kr`;
  const flere = (n, en, mange) => `${n} ${n === 1 ? en : mange}`;
  const sortknapper = $$(".sortknapp"), brett = $("#pluggbrett"), tom = $("#brett-tom");
  const fulltNavn = k => `${$("b", k).textContent}, ${$("small", k).textContent}`;
  const knappFor = id => sortknapper.find(k => k.dataset.id === id);
  const hode = id => $("img", knappFor(id)).getAttribute("src");
  const plasser = []; // sortene i rekkefølgen de er lagt i, én per plass (tre plugger)
  const tegnBrett = ny => {
    const plugger = plasser.length * ENHET, varer = plugger * PRIS;
    const sats = STIGE.reduce((r, [fra, p]) => plugger >= fra ? p : r, 0);
    const avslag = Math.round(varer * sats), betale = plugger ? varer - avslag + FRAKT : 0;
    const fullt = plasser.length >= PLASSER;
    // Sortene: antallet står i et lite merke, og knappens navn sier hva et trykk gjør og hvor mange som ligger i brettet.
    sortknapper.forEach(k => {
      const n = plasser.filter(id => id === k.dataset.id).length * ENHET;
      $(".ant", k).textContent = n || "";
      k.setAttribute("aria-label", `Legg ${ENHET} ${fulltNavn(k)} i brettet, ${kr(ENHET * PRIS)}.${n ? ` ${n} i brettet nå.` : ""}`);
      k.setAttribute("aria-disabled", String(fullt));
    });
    // Brettet: fylte plasser er knapper som tar ut de tre pluggene. Tomme plasser er stiplede hull.
    brett.innerHTML = Array.from({ length: PLASSER }, (_, i) => {
      const id = plasser[i];
      if (!id) return `<span class="plass" aria-hidden="true"><i></i><i></i><i></i></span>`;
      return `<button type="button" class="plass${i === ny ? " ny" : ""}" data-i="${i}" aria-label="Ta ut ${ENHET} ${fulltNavn(knappFor(id))}">${`<img src="${hode(id)}" alt="">`.repeat(ENHET)}</button>`;
    }).join("");
    tom.disabled = !plasser.length;
    $("#brett-antall").textContent = flere(plugger, "plugg", "plugger");
    $("#brett-varer").textContent = kr(varer);
    $("#brett-sats").textContent = `${Math.round(sats * 100)} %`;
    $("#brett-avslag").textContent = avslag ? `−${kr(avslag)}` : "0 kr";
    $("#brett-betale").textContent = kr(betale);
    $$(".trinn li").forEach(li => li.classList.toggle("na", plugger >= +li.dataset.fra));
    // Dyttet: hvor lite som mangler til neste trinn.
    const neste = STIGE.find(([fra]) => plugger < fra);
    $("#brett-dyttet").textContent =
      !plugger ? "Trykk på en blomst for å legge tre plugger i brettet. 75 kr per plugg."
      : fullt ? "Brettet er fullt her. I droppet er det plass til flere."
      : neste ? `${plugger} plugger. ${neste[0] - plugger} til, så får du ${Math.round(neste[1] * 100)} % rabatt på pluggene.`
      : `${plugger} plugger. Du har ${Math.round(sats * 100)} % rabatt på alle pluggene.`;
    $("#brett-opplest").textContent = plugger ? `${flere(plugger, "plugg", "plugger")} i brettet. ${sats ? `${Math.round(sats * 100)} % rabatt. ` : ""}Å betale ${kr(betale)}.` : "Brettet er tomt.";
  };
  // Hodet flyr fra sorten til plassen i brettet, så man ser hvor det havner. Ikke med «mindre bevegelse».
  const fly = (fra, til) => {
    if (rolig || !til) return;
    const a = fra.getBoundingClientRect(), b = til.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) return;
    const bilde = fra.cloneNode();
    bilde.className = "flyr";
    Object.assign(bilde.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(bilde);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = b.height / a.height;
    bilde.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx}px, ${dy - 40}px) scale(${(1 + s) / 2})`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0 }],
      { duration: 520, easing: "cubic-bezier(.3, .6, .3, 1)" }).finished.then(() => bilde.remove());
  };
  $("#sortvalg").addEventListener("click", e => {
    const k = e.target.closest(".sortknapp");
    if (!k || plasser.length >= PLASSER) return;
    plasser.push(k.dataset.id);
    tegnBrett(plasser.length - 1);
    fly($("img", k), brett.querySelector(`[data-i="${plasser.length - 1}"]`));
  });
  brett.addEventListener("click", e => {
    const p = e.target.closest("button.plass");
    if (!p) return;
    const i = +p.dataset.i;
    plasser.splice(i, 1);
    tegnBrett();
    // Fokus blir i brettet, på plassen som rykket opp, eller på den før. Er brettet tomt, går det tilbake til sortene.
    (brett.querySelector(`[data-i="${Math.min(i, plasser.length - 1)}"]`) || sortknapper[0]).focus({ preventScroll: true });
  });
  tom.addEventListener("click", () => { plasser.length = 0; tegnBrett(); sortknapper[0].focus({ preventScroll: true }); });
  tegnBrett();
  // «Si fra når droppet åpner» går til påmeldingen nederst, med markøren i e-postfeltet.
  $$("[data-til-pamelding]").forEach(a => a.addEventListener("click", e => {
    const felt = $("#epost-bunn");
    if (!felt) return;
    e.preventDefault();
    $("#nyhetsbrev").scrollIntoView({ behavior: rolig ? "auto" : "smooth" });
    felt.focus({ preventScroll: true });
  }));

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
      <dl class="epost-tall"><div><dt>Når</dt><dd>Lørdag 24. april, kl. 11</dd></div><div><dt>Pris</dt><dd>450 kr</dd></div><div><dt>Plasser</dt><dd>4 av 12 igjen</dd></div></dl>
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

  // KURS, SELVPLUKK OG BUKETTER: filter på type.
  const typeknapper = $$("[data-type]").filter(b => b.tagName === "BUTTON");
  typeknapper.forEach(b => b.addEventListener("click", () => {
    typeknapper.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    $$("#hendelser li").forEach(li => { li.hidden = !!b.dataset.type && li.dataset.type !== b.dataset.type; });
  }));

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

  // PÅMELDINGEN: tomt felt, ugyldig adresse og manglende valg stopper, med melding på norsk. Så kommer takken, med et ønskefelt.
  // Bare påmeldingen man brukte, byttes ut. Byttes de andre også, endrer siden høyde over leseren, og det ser ut som den ruller.
  const mal = $("#takkmal");
  const takk = brukt => {
    const t = mal.content.firstElementChild.cloneNode(true);
    t.querySelector(".onske").addEventListener("submit", e => {
      e.preventDefault();
      const felt = e.target.querySelector("textarea");
      if (!felt.value.trim()) { felt.focus(); return; }
      e.target.outerHTML = `<p class="takktekst">Takk for ønsket. Vi leser alt.</p>`;
      t.focus({ preventScroll: true });
    });
    brukt.replaceWith(t);
    t.focus({ preventScroll: true });
  };
  $$("[data-pamelding]").forEach(f => {
    const feil = $(".feil", f), epost = $("input[type=email]", f);
    const si = (tekst, felt) => { feil.textContent = tekst; feil.hidden = false; felt.setAttribute("aria-invalid", "true"); felt.focus(); };
    f.addEventListener("submit", e => {
      e.preventDefault();
      feil.hidden = true; epost.removeAttribute("aria-invalid");
      const verdi = epost.value.trim();
      if (!verdi) return si("Skriv e-postadressen din.", epost);
      if (!epost.checkValidity() || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(verdi)) return si("Adressen ser ikke riktig ut. Sjekk at den har @ og et domene.", epost);
      if (!$("input[type=radio]:checked", f)) return si("Velg om blomster er jobb eller hobby for deg.", $("input[type=radio]", f));
      takk(f);
    });
  });


  // SKISSEMERKET: på mobil står bare «Skisse». Et trykk viser resten, et nytt trykk skjuler den.
  const merke = $(".skissemerke"), merkeknapp = $(".skisseknapp");
  merkeknapp.addEventListener("click", () => merkeknapp.setAttribute("aria-expanded", String(merke.classList.toggle("apen"))));

  // Innholdet glir inn første gang det kommer til syne. Bare det som ligger under vinduet når siden lastes, og ikke med mindre bevegelse.
  if (!rolig && "IntersectionObserver" in window) {
    const ser = new IntersectionObserver(t => t.forEach(x => { if (x.isIntersecting) { x.target.classList.add("synlig"); ser.unobserve(x.target); } }), { threshold: .08, rootMargin: "0px 0px -4% 0px" });
    $$(".kapittelhode, .sokefelt, .bibliotekinn, .bondevisning, .nav-liste, .finn, .handel, .droppflate, .faner, .epostramme, .hendelser, .foresporsel, .omtale, .svarene, .brevinn")
      .filter(e => e.getBoundingClientRect().top > innerHeight)
      .forEach(e => { e.classList.add("glid"); ser.observe(e); });
  }
}

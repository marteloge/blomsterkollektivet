// Runde 13, anbefalingen: siden til ett dropp før det åpner (dropp.html). Lastes etter felles.js.
// Her fylles brettet og her lagres det. Scoop står i HTML-en. De to andre droppene er eksempler og bygges av tabellen under (?dropp=sommerblomster, ?dropp=sensommer).
// Ingenting sendes noe sted i skissen. Brettene og kontoen huskes i nettleseren, så man kan fortsette der man slapp. Passordet huskes ikke.
{
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const vask = s => s.replace(/[<>&"]/g, "");
  const HAKE = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="m6.5 10.2 2.4 2.4 4.6-5"/></svg>`;

  // DE ANDRE DROPPENE. Sortene er [id, navn, farge, bilde, bredde, høyde]. Bildene ligger under design/assets.
  const H = "../../assets/blaatrykk/hoder/", B = "../../assets/blomst/";
  const DROPP = {
    sommerblomster: {
      navn: "Sommerblomster", om: "Kosmos, zinnia og andre du kan klippe av hele sommeren. Pluggene sendes i mai.",
      bonde: ["Blomster i Byen", "Marte, Stavanger", "marte.jpg", 2160, 1212, "47% 32%", 1.7],
      sorter: [["purity", "Kosmos Purity", "hvit", `${H}purity.webp`, 760, 640], ["sensation", "Kosmos Sensation", "rosa", `${H}sensation.webp`, 722, 760], ["zinnia-queen", "Zinnia Queen Lime Red", "rød og lime", `${H}zinnia-queen.webp`, 760, 714],
        ["zinnia-korall", "Zinnia", "korall", `${H}zinnia-korall.webp`, 760, 731], ["ringblomst", "Ringblomst", "oransje", `${H}ringblomst.webp`, 680, 673], ["kornblomst", "Kornblomst", "blå", `${H}kornblomst.webp`, 760, 698]],
    },
    sensommer: {
      navn: "Sensommer", om: "Asters, solhatt og andre som blomstrer langt ut i september. Pluggene sendes i mai.",
      bonde: ["Blom i vase", "Fjola, Jæren", "fjola.jpg", 603, 804, "66% 46%", 3.2],
      sorter: [["asters-lilla", "Sommerasters", "lilla", `${B}asters-lilla.webp`, 760, 743], ["asters-rod", "Sommerasters", "rød", `${B}asters-rod.webp`, 760, 778], ["knautia", "Knautia", "mørk rød", `${B}knautia.webp`, 760, 469],
        ["solhatt", "Solhatt", "gul", `${B}solhatt.webp`, 760, 738], ["evighet", "Evighetsblomst", "rosa", `${H}evighet.webp`, 760, 678]],
    },
  };
  const valgt = DROPP[new URLSearchParams(location.search).get("dropp")];
  if (valgt) {
    const [merke, hvem, bilde, b, h, fokus, zoom] = valgt.bonde;
    document.title = `${valgt.navn}: Blomsterkollektivet`;
    $("#tittel").textContent = valgt.navn;
    $("#d-om").textContent = valgt.om;
    $("#d-bonde").innerHTML = `<span class="ansikt"><img src="../../assets/folk/${bilde}" alt="" width="${b}" height="${h}" style="--fokus:${fokus};--zoom:${zoom}"></span><span><b>${merke}</b>${hvem}</span>`;
    $("#sortvalg").innerHTML = valgt.sorter.map(([id, navn, farge, src, sb, sh]) =>
      `<li><button type="button" class="sortvalget" data-id="${id}"><img src="${src}" alt="" width="${sb}" height="${sh}"><b>${navn}</b><span>${farge}</span></button></li>`).join("");
    $("#epost-brett").innerHTML = valgt.sorter.slice(0, 3).map(([, sortnavn, , src], i) => `<li><img src="${src}" alt=""><b>${3 - i}</b>${sortnavn}</li>`).join("");
    $$("[data-droppnavn]").forEach(e => { e.textContent = valgt.navn; });
    $$("[data-bondenavn]").forEach(e => { e.textContent = merke; });
    $(".lekebrett").setAttribute("aria-label", `Brettet ditt i ${valgt.navn}`);
  }
  const navn = $("#tittel").textContent;

  // PLANEN: brettene per dropp, og kontoen. Samme nøkkel som droppkortene leser i felles.js.
  const NOKKEL = "bk-runde13-brett";
  let plan = { konto: null, brett: {} };
  try { plan = { ...plan, ...JSON.parse(localStorage.getItem(NOKKEL)) }; } catch { /* uten lagring virker brettet, bare uten å huske */ }
  const husk = () => { try { localStorage.setItem(NOKKEL, JSON.stringify(plan)); } catch { /* se over */ } };

  // NY KONTO: et vindu over siden, med slør bak og samme myke bølgekant som flisene til bøndene. Feltene er de samme som på /ny-konto i butikken:
  // fornavn, etternavn, e-post og passord på minst åtte tegn. Escape, krysset og et trykk på sløret lukker. Ingenting sendes, og passordet tas ikke vare på.
  const vindu = $(".kontovindu"), kvSkjema = $("form", vindu), kvFeil = $(".feil", vindu);
  let etterKonto = null; // det som skal skje når kontoen er laget: lagre brettet
  const apneKonto = (bilder, ferdig) => {
    etterKonto = ferdig;
    // Øverst i vinduet står pluggene fra brettet, så man ser hva som blir lagret. Flere enn ni vises som et tall.
    $(".kv-brett", vindu).innerHTML = bilder.slice(0, 9).map(src => `<img src="${src}" alt="">`).join("") + (bilder.length > 9 ? `<span>+${bilder.length - 9}</span>` : "");
    kvFeil.hidden = true;
    $$("[aria-invalid]", kvSkjema).forEach(f => f.removeAttribute("aria-invalid"));
    vindu.showModal();
  };
  $(".kv-lukk", vindu).addEventListener("click", () => vindu.close());
  vindu.addEventListener("click", e => { if (e.target === vindu) vindu.close(); });
  kvSkjema.addEventListener("submit", e => {
    e.preventDefault();
    const f = kvSkjema.elements;
    $$("[aria-invalid]", kvSkjema).forEach(x => x.removeAttribute("aria-invalid"));
    const si = (tekst, felt) => { kvFeil.textContent = tekst; kvFeil.hidden = false; felt.setAttribute("aria-invalid", "true"); felt.focus(); };
    if (!f.fornavn.value.trim()) return si("Skriv fornavnet ditt.", f.fornavn);
    if (!f.etternavn.value.trim()) return si("Skriv etternavnet ditt.", f.etternavn);
    const epost = f.epost.value.trim();
    if (!epost) return si("Skriv e-postadressen din.", f.epost);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(epost)) return si("Adressen ser ikke riktig ut. Sjekk at den har @ og et domene.", f.epost);
    if (f.passord.value.length < 8) return si("Passordet må ha minst 8 tegn.", f.passord);
    plan.konto = { fornavn: f.fornavn.value.trim(), epost };
    f.passord.value = "";
    vindu.close();
    etterKonto?.();
  });

  // BRETTET. Et trykk på en sort setter én plugg i én plass, og brettet har ingen grense: det begynner med to rader, og får en rad til når det trengs.
  // Sorten viser hvor mange av den som står i brettet. Ingen priser og ingen regning før droppet åpner.
  // «Lagre brettet» krever en konto. Første gang kommer vinduet opp, etter det holder ett trykk. Et lagret brett følger med videre når det endres.
  const RAD = innerWidth <= 900 ? 8 : 6;
  const brett = $(".lekebrett"), linje = $(".brettlinje"), lagre = $(".lagre"), tom = $(".tom-knapp"), kvitt = $(".lagret"), hint = $(".lagrehint");
  const valgene = $$(".sortvalget");
  const valgFor = id => valgene.find(v => v.dataset.id === id);
  const bildeFor = id => $("img", valgFor(id)).getAttribute("src");
  const navnFor = id => `${$("b", valgFor(id)).textContent}${valgene.filter(v => $("b", v).textContent === $("b", valgFor(id)).textContent).length > 1 ? `, ${$("span", valgFor(id)).textContent}` : ""}`;
  const mitt = plan.brett[navn] ||= { plasser: [], lagret: false };
  mitt.plasser = mitt.plasser.filter(valgFor);
  valgene.forEach(v => v.setAttribute("aria-label", `Sett ${navnFor(v.dataset.id)} i brettet`));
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
  // E-POSTEN man får når droppet åpner: brettet som linjer, én per sort, og knappen som legger det i handlekurven.
  // Med et tomt brett står eksemplet fra HTML-en.
  const epostbrett = $("#epost-brett"), eksempel = epostbrett.innerHTML, epostmerke = $("#epost-merke");
  const tegn = ny => {
    const n = mitt.plasser.length;
    if (!n || !plan.konto) mitt.lagret = false;
    // Minst to rader, og alltid minst én ledig plass. Fylte plasser er knapper som tar pluggen ut. Tomme plasser er stiplede hull.
    const plasser = Math.max(2 * RAD, Math.ceil((n + 1) / RAD) * RAD);
    brett.style.setProperty("--rad", RAD);
    brett.innerHTML = Array.from({ length: plasser }, (_, i) => i >= n ? `<span class="plass" aria-hidden="true"></span>`
      : `<button type="button" class="plass${i === ny ? " ny" : ""}" data-i="${i}" aria-label="Ta ut ${navnFor(mitt.plasser[i])}"><img src="${bildeFor(mitt.plasser[i])}" alt=""></button>`).join("");
    // Antallet per sort, i rekkefølgen sortene først ble valgt.
    const antall = new Map();
    mitt.plasser.forEach(id => antall.set(id, (antall.get(id) || 0) + 1));
    valgene.forEach(v => { const a = antall.get(v.dataset.id); v.dataset.antall = a || ""; });
    lagre.hidden = mitt.lagret;
    lagre.disabled = !n;
    kvitt.hidden = !mitt.lagret;
    kvitt.innerHTML = mitt.lagret ? `${HAKE}<span>Brettet er lagret på Min side, ${vask(plan.konto.fornavn)}. Endringer lagres av seg selv. Du får e-post til <b>${vask(plan.konto.epost)}</b> så fort ${navn} åpner.</span>` : "";
    hint.hidden = mitt.lagret;
    tom.disabled = !n;
    linje.textContent = !n ? "Trykk på en sort, så havner en plugg i brettet." : `${n} ${n === 1 ? "plugg" : "plugger"} i brettet.`;
    epostmerke.hidden = n > 0;
    epostbrett.innerHTML = !n ? eksempel : [...antall].map(([id, a]) => `<li><img src="${bildeFor(id)}" alt=""><b>${a}</b>${navnFor(id)}</li>`).join("");
    $("#epost-hei").textContent = plan.konto ? `Hei ${plan.konto.fornavn}.` : "Hei.";
    husk();
  };
  const lagreBrettet = () => { mitt.lagret = true; tegn(); kvitt.focus({ preventScroll: true }); };
  $("#sortvalg").addEventListener("click", e => {
    const v = e.target.closest(".sortvalget");
    if (!v) return;
    mitt.plasser.push(v.dataset.id);
    tegn(mitt.plasser.length - 1);
    fly($("img", v), brett.querySelector(`[data-i="${mitt.plasser.length - 1}"]`));
  });
  brett.addEventListener("click", e => {
    const p = e.target.closest("button.plass");
    if (!p) return;
    // Fokus blir i brettet, på plassen som rykket opp, eller på den før. Er brettet tomt, går det tilbake til sortene.
    const i = +p.dataset.i;
    mitt.plasser.splice(i, 1);
    tegn();
    (brett.querySelector(`[data-i="${Math.min(i, mitt.plasser.length - 1)}"]`) || valgene[0]).focus({ preventScroll: true });
  });
  tom.addEventListener("click", () => { mitt.plasser.length = 0; tegn(); valgene[0].focus({ preventScroll: true }); });
  // Uten konto kommer vinduet for ny konto opp. Med konto holder ett trykk.
  lagre.addEventListener("click", () => { if (plan.konto) lagreBrettet(); else apneKonto(mitt.plasser.map(bildeFor), lagreBrettet); });
  tegn();
}

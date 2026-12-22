// Blomstermarked, runde 13 (2026-12-22): data og det alle flatene har felles.
// Ett marked, Vårmarked på Bryne torg, sett fra publikum (index.html), fra telefonen på markedet (pa-markedet.html),
// fra arrangøren (arrangor.html), fra bonden (bonde.html) og der markedet vises ellers (ellers.html).
// Alt huskes i nettleseren under én nøkkel, «bk-runde13-marked», så det man gjør på én flate, vises på de andre:
// runden fra publikumssiden står på telefonen, et kjøp på telefonen kommer i bondens salg, «Utsolgt» fra bonden står på telefonen,
// og en søknad arrangøren godkjenner, gir en ny bonde på publikumssiden. Ingenting sendes noe sted.
// Funnet på: alle bøndene unntatt Blom i vase og Blomster i Byen, datoene, varene, prisene, antallene og tallene. Se skissemerket.
window.MK = (() => {
  const NOKKEL = "bk-runde13-marked";
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const H = "../../assets/blaatrykk/hoder/", B = "../../assets/blomst/", G = "../assets/gard/", F = "../../assets/folk/";

  const marked = {
    navn: "Vårmarked på Bryne torg", kort: "Vårmarked", dag: "Lørdag 15. mai 2027", kortdag: "lør 15. mai", dato: "2027-05-15",
    tid: "10–13", fra: "10.00", til: "13.00", sted: "Bryne torg", kommune: "Time", plasser: 8, standleie: 250, kommer: 412,
    lenke: "blomsterkollektivet.no/m/bryne27", arrangor: "fjola",
    neste: { navn: "Høstmarked på Bryne torg", dag: "Lørdag 4. september 2027", kortdag: "lør 4. sep" },
  };

  // Bøndene. ig er følgere på Instagram, ep er følgere her på Blomsterkollektivet (de som får e-post). Bare Fjolas 5 805 er ekte.
  const bonder = {
    fjola: { navn: "Blom i vase", hvem: "Fjola", sted: "Jæren", bilde: F + "fjola.jpg", fokus: "55% 35%", konto: "@blomivase", ig: 5805, ep: 1240, om: "Stauder som er potta opp, georginer og de første bukettene fra åkeren." },
    sora: { navn: "Søra hagen", hvem: "Sølvi", sted: "Klepp", bilde: G + "georginer.jpg", konto: "@sorahagen", ig: 2410, ep: 380, om: "Sommerblomster i plugg, og frø fra egen åker." },
    marte: { navn: "Blomster i Byen", hvem: "Marte", sted: "Storhaug i Stavanger", bilde: F + "marte.jpg", fokus: "50% 30%", konto: "@blomsteribyen", ig: 1930, ep: 610, om: "Skabiosa Scoop og kosmos, drevet fram midt i byen." },
    lyng: { navn: "Lyngbakken", hvem: "Eirik", sted: "Egersund", bilde: G + "hage-sti.jpg", konto: "@lyngbakken", ig: 860, ep: 140, om: "Stauder som tåler vind og salt." },
    straa: { navn: "Strå og stilk", hvem: "Hanne", sted: "Sandnes", bilde: G + "bukett-kosmos.jpg", konto: "@straaogstilk", ig: 3120, ep: 420, om: "Blomster til tørking, og plugger til dem som vil dyrke selv." },
    haa: { navn: "Hagen på Hå", hvem: "Tor", sted: "Hå", bilde: G + "plugg-hender.jpg", konto: "@hagenpaha", ig: 1270, ep: 230, om: "Skabiosa i alle farger, og peoner i potte." },
    // På plattformen, men ikke med (ennå). To har søkt, tre kan inviteres. De har ikke bilde, så blomsten de dyrker mest står i stedet.
    enga: { navn: "Engen på Nærbø", hvem: "Liv", sted: "Nærbø", hode: B + "solhatt.webp", konto: "@engenpanarbo", ig: 1480, ep: 210, km: 9, om: "Stauder og frø." },
    rusk: { navn: "Ruskeblom", hvem: "Siri", sted: "Sandnes", hode: H + "zinnia-korall.webp", konto: "@ruskeblom", ig: 2050, ep: 300, km: 17, om: "Buketter og georgineknoller." },
    sjo: { navn: "Sjøbris blomster", hvem: "Ola", sted: "Sola", hode: H + "purity.webp", konto: "@sjobris", ig: 940, ep: 120, km: 24, om: "Kosmos og løvemunn." },
    stille: { navn: "Stille stilk", hvem: "Mona", sted: "Randaberg", hode: H + "bonbon-punch.webp", konto: "@stillestilk", ig: 610, ep: 90, km: 33, om: "Skabiosa og nellik." },
    kvist: { navn: "Kvisten", hvem: "Per", sted: "Ålgård", hode: H + "kornblomst.webp", konto: "@kvisten", ig: 320, ep: 40, km: 21, om: "Busker og klatreplanter." },
  };

  // Det bonden tar med. type: plugg, staude, knoll, bukett, fro. hode er et frilagt bilde, tegning er en av Martes strektegninger.
  // hold: kan holdes av og hentes på standen.
  const varer = [
    { id: "f1", bonde: "fjola", navn: "Kosmos Sensation", type: "plugg", pris: 35, ca: 80, hode: H + "sensation.webp" },
    { id: "f2", bonde: "fjola", navn: "Zinnia Queen Lime", type: "plugg", pris: 35, ca: 60, hode: H + "zinnia-queen.webp" },
    { id: "f3", bonde: "fjola", navn: "Georgine Café au Lait", type: "knoll", pris: 129, ca: 25, tegning: "georgine", hold: true },
    { id: "f4", bonde: "fjola", navn: "Stauder, potta opp", type: "staude", pris: 99, fra: true, ca: 40, tegning: "revebjelle" },
    { id: "f5", bonde: "fjola", navn: "Vårbukett", type: "bukett", pris: 250, ca: 15, tegning: "tulipan", hold: true },
    { id: "s1", bonde: "sora", navn: "Zinnia Korall", type: "plugg", pris: 35, ca: 60, hode: H + "zinnia-korall.webp" },
    { id: "s2", bonde: "sora", navn: "Ringblomst", type: "plugg", pris: 25, ca: 80, hode: H + "ringblomst.webp" },
    { id: "s3", bonde: "sora", navn: "Kornblomst", type: "plugg", pris: 25, ca: 70, hode: H + "kornblomst.webp" },
    { id: "s4", bonde: "sora", navn: "Frø, jomfru i det grønne", type: "fro", pris: 39, ca: 100, hode: H + "nigella.webp" },
    { id: "m1", bonde: "marte", navn: "Scoop Candy", type: "plugg", pris: 45, ca: 40, hode: H + "candy.webp", hold: true },
    { id: "m2", bonde: "marte", navn: "Scoop Lavender", type: "plugg", pris: 45, ca: 40, hode: H + "lavender.webp", hold: true },
    { id: "m3", bonde: "marte", navn: "Scoop Marshmallow", type: "plugg", pris: 45, ca: 30, hode: H + "marshmallow.webp" },
    { id: "m4", bonde: "marte", navn: "Scoop Raspberry Ripple", type: "plugg", pris: 45, ca: 30, hode: H + "raspberry-ripple.webp" },
    { id: "m5", bonde: "marte", navn: "Kosmos Purity", type: "plugg", pris: 35, ca: 50, hode: H + "purity.webp" },
    { id: "l1", bonde: "lyng", navn: "Asters", type: "staude", pris: 119, ca: 30, hode: B + "asters-lilla.webp" },
    { id: "l2", bonde: "lyng", navn: "Solhatt", type: "staude", pris: 119, ca: 25, hode: B + "solhatt.webp" },
    { id: "l3", bonde: "lyng", navn: "Knautia", type: "staude", pris: 129, ca: 20, hode: B + "knautia.webp" },
    { id: "l4", bonde: "lyng", navn: "Marikåpe", type: "staude", pris: 99, ca: 20, tegning: "matrem" },
    { id: "t1", bonde: "straa", navn: "Evighetsblomst", type: "plugg", pris: 35, ca: 60, hode: H + "evighet.webp" },
    { id: "t2", bonde: "straa", navn: "Bon Bon French Vanilla", type: "plugg", pris: 45, ca: 30, hode: H + "bonbon-french-vanilla.webp" },
    { id: "t3", bonde: "straa", navn: "Jomfru i det grønne, hvit", type: "plugg", pris: 35, ca: 40, hode: B + "nigella-hvit.webp" },
    { id: "t4", bonde: "straa", navn: "Tørket bukett", type: "bukett", pris: 190, ca: 20, tegning: "valmue", hold: true },
    { id: "h1", bonde: "haa", navn: "Scoop Red Velvet", type: "plugg", pris: 45, ca: 30, hode: H + "red-velvet.webp" },
    { id: "h2", bonde: "haa", navn: "Scoop Sweet Cherry", type: "plugg", pris: 45, ca: 30, hode: H + "sweet-cherry.webp" },
    { id: "h3", bonde: "haa", navn: "Focal White", type: "plugg", pris: 45, ca: 25, hode: H + "focal-white.webp" },
    { id: "h4", bonde: "haa", navn: "Peon i potte", type: "staude", pris: 249, ca: 10, tegning: "pion", hold: true },
    // Søknadene: det de to vil ta med.
    { id: "e1", bonde: "enga", navn: "Solhatt", type: "staude", pris: 109, ca: 30, hode: B + "solhatt.webp" },
    { id: "e2", bonde: "enga", navn: "Asters, rød", type: "staude", pris: 109, ca: 20, hode: B + "asters-rod.webp" },
    { id: "e3", bonde: "enga", navn: "Frø, kornblomst", type: "fro", pris: 35, ca: 60, hode: H + "kornblomst.webp" },
    { id: "r1", bonde: "rusk", navn: "Georgineknoller", type: "knoll", pris: 89, ca: 40, tegning: "georgine" },
    { id: "r2", bonde: "rusk", navn: "Zinnia Korall", type: "plugg", pris: 35, ca: 50, hode: H + "zinnia-korall.webp" },
    { id: "r3", bonde: "rusk", navn: "Vårbukett", type: "bukett", pris: 220, ca: 12, tegning: "ranunkel", hold: true },
  ];
  const typer = { plugg: "Pluggplante", staude: "Staude i potte", knoll: "Knoll", bukett: "Bukett", fro: "Frø" };
  const flertall = { plugg: "Pluggplanter", staude: "Stauder", knoll: "Knoller", bukett: "Buketter", fro: "Frø" };
  // Det Marte legger ut på bondens side (bonde.html), erstatter listen for Blomster i Byen på alle flatene.
  const vare = id => varer.find(v => v.id === id) || t.bonde.varer?.find(v => v.id === id);
  const varerFor = b => b === "marte" && t.bonde.varer ? t.bonde.varer : varer.filter(v => v.bonde === b);

  // TILSTAND. plan er hvem som står på hver plass. Den settes av arrangøren og leses av alle flatene.
  const start = () => ({
    kommer: null, neste: null, runde: [], rundeBonder: [], innom: [], holdt: {}, kurv: {}, betalt: [], dekning: true, varsel: null, folger: [],
    plan: { 1: "fjola", 2: "sora", 3: "marte", 4: "lyng", 5: "straa", 6: "haa", 7: null, 8: null },
    invitert: [], soknad: {}, ekstraKommer: 0, epostGodkjent: false, markedLagret: null,
    bonde: { svar: null, sokt: {}, varer: null, pakket: [], utsolgt: ["m4"], salg: [] },
  });
  let t;
  try { t = Object.assign(start(), JSON.parse(localStorage.getItem(NOKKEL)) || {}); } catch { t = start(); }
  t.bonde = Object.assign(start().bonde, t.bonde);
  const lagre = () => { try { localStorage.setItem(NOKKEL, JSON.stringify(t)); } catch { /* uten lagring virker skissen til neste lasting */ } };
  const nullstill = () => { try { localStorage.removeItem(NOKKEL); } catch { /* */ } location.reload(); };
  // Stand for en bonde, og bøndene i rekkefølgen de står.
  const standFor = b => Number(Object.keys(t.plan).find(p => t.plan[p] === b)) || null;
  const iPlan = () => Object.keys(t.plan).map(Number).sort((a, b) => a - b).filter(p => t.plan[p]).map(p => ({ plass: p, bonde: t.plan[p] }));

  const kr = n => `${Math.round(n).toLocaleString("nb-NO")}\u00a0kr`;
  const tall = n => Math.round(n).toLocaleString("nb-NO");
  const pris = v => `${v.fra ? "fra " : ""}${kr(v.pris)}`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // Et bilde av varen: det frilagte hodet, eller tegningen i trykkfargen.
  const bilde = (v, alt = "") => v.hode ? `<img src="${v.hode}" alt="${esc(alt)}" loading="lazy">` : `<i class="m-${v.tegning}" ${alt ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"'}></i>`;
  const ansikt = (b, kl = "fjes") => {
    const x = bonder[b];
    return x.bilde ? `<span class="${kl}"><img src="${x.bilde}" alt="" style="--fokus:${x.fokus || "50% 50%"}" loading="lazy"></span>`
      : `<span class="${kl} fjes-hode"><img src="${x.hode}" alt="" loading="lazy"></span>`;
  };

  // STEMPEL med tekst i ring, som på bondekortene i anbefalingen (.stempel i stil.css). Hver får sin egen id på stien.
  let stempelNr = 0;
  const stempel = (ring, midt, kl = "") => {
    const id = `ring-mk-${++stempelNr}`;
    return `<svg class="stempel ${kl}" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="${id}" d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0"/></defs><circle cx="50" cy="50" r="49"/><g class="ringgruppe"><text class="ringtekst"><textPath href="#${id}" textLength="230">${esc(ring)}</textPath></text></g><text class="navn" x="50" y="${midt.length > 3 ? 57 : 62}" ${midt.length > 3 ? "" : 'style="font-size:30px"'}>${esc(midt)}</text></svg>`;
  };

  // QR-KODE fra qr.js: ekte koder til markedet og hver plass. Rutene tegnes som én sti. Midt i står en blomst på hvit bunn.
  // Nivå H tåler at en sjettedel av koden er dekket, og blomsten dekker under en tidel.
  const qr = (nokkel, { blomst = H + "candy.webp", tittel = "" } = {}) => {
    const k = window.QRKODER[nokkel], n = k.n, q = 2, s = n + q * 2;
    const bit = i => (parseInt(k.ruter[i >> 2], 16) >> (3 - (i & 3))) & 1;
    let d = "";
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (!bit(r * n + c)) { c++; continue; }
        let l = 1; while (c + l < n && bit(r * n + c + l)) l++;
        d += `M${c + q} ${r + q}h${l}v1h-${l}z`; c += l;
      }
    }
    const m = s / 2, rr = n * .14;
    return `<svg class="qrkode" viewBox="0 0 ${s} ${s}" role="img" aria-label="${esc(tittel || "QR-kode til " + k.adresse)}"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="currentColor" shape-rendering="crispEdges"/><circle cx="${m}" cy="${m}" r="${rr}" fill="#fff"/>${blomst ? `<image href="${blomst}" x="${m - rr * .86}" y="${m - rr * .86}" width="${rr * 1.72}" height="${rr * 1.72}"/>` : ""}</svg>`;
  };

  // TORGPLANEN: en enkel tegning av torget ovenfra, ikke et kart. Åtte plasser i to rader mot hverandre, 1–4 øverst fra venstre
  // og 5–8 nederst fra høyre, så runden blir en sløyfe fra inngangen. Plassene i runden er fylt, og ruten tegnes mellom dem i rekkefølge.
  const PLASS = { 1: [96, 64], 2: [176, 64], 3: [256, 64], 4: [336, 64], 5: [336, 196], 6: [256, 196], 7: [176, 196], 8: [96, 196] };
  const torgplan = ({ runde = [], innom = [], valgt = null, navn = false, tittel = "Torgplan over Bryne torg", knapper = false } = {}) => {
    const stopp = [...new Set(runde)].sort((a, b) => a - b);
    let rute = "";
    if (stopp.length) {
      let [x0, y0] = [22, 130];
      rute = `M${x0} ${y0}`;
      stopp.forEach(p => {
        const [x, y] = PLASS[p], ty = y < 130 ? y + 34 : y - 34;
        rute += ` C${(x0 + x) / 2} ${y0} ${(x0 + x) / 2 + 8} 130 ${x} ${ty}`;
        [x0, y0] = [x, ty];
      });
    }
    const telt = p => {
      const [x, y] = PLASS[p], b = t.plan[p], i = stopp.includes(p), v = innom.includes(p);
      const kl = ["tp-stand", i && "tp-med", v && "tp-innom", !b && "tp-ledig", valgt === p && "tp-valgt"].filter(Boolean).join(" ");
      // Teltet er en firkant med en bølget kant mot gangen, som en markise.
      const ned = y < 130, kant = `a6 6 0 0 ${ned ? 1 : 0} -12 0`.repeat(5);
      const form = ned ? `M${x - 30} ${y - 22}h60v44${kant}z` : `M${x - 30} ${y + 22}h60v-44${kant}z`;
      const navnet = navn && b ? `<text class="tp-navn" x="${x}" y="${ned ? y - 30 : y + 40}">${esc(bonder[b].navn)}</text>` : "";
      const inn = `<path class="tp-telt" d="${form}"/><circle class="tp-ring" cx="${x}" cy="${ned ? y - 2 : y + 2}" r="14"/><text class="tp-nr" x="${x}" y="${(ned ? y - 2 : y + 2) + 5.5}">${v ? "✓" : p}</text>${navnet}`;
      return knapper ? `<g class="${kl}" data-plass="${p}" tabindex="0" role="button" aria-label="Plass ${p}${b ? ", " + esc(bonder[b].navn) : ", ledig"}">${inn}</g>`
        : `<g class="${kl}" data-plass="${p}">${inn}</g>`;
    };
    return `<svg class="torgplan" viewBox="0 0 420 270" role="img" aria-label="${esc(tittel)}">
      <rect class="tp-gate" x="0" y="246" width="420" height="24"/><text class="tp-tekst" x="210" y="263">Gata</text>
      <rect class="tp-torg" x="40" y="14" width="356" height="226" rx="30"/>
      <circle class="tp-tre" cx="60" cy="34" r="12"/><circle class="tp-tre" cx="376" cy="34" r="12"/><circle class="tp-tre" cx="376" cy="220" r="12"/><circle class="tp-tre" cx="60" cy="220" r="12"/>
      <path class="tp-pil" d="M2 130h26m-7-6 7 6-7 6"/><text class="tp-tekst tp-inngang" x="46" y="122">Inn</text>
      <g class="tp-symbol"><circle cx="404" cy="96" r="14"/><text x="404" y="100.5">Kafé</text><circle cx="404" cy="164" r="14"/><text x="404" y="168.5">WC</text></g>
      ${Object.keys(PLASS).map(Number).map(telt).join("")}
      ${rute ? `<path class="tp-rute" d="${rute}" pathLength="1"/>` : ""}
    </svg>`;
  };

  // IKONENE: tynne streker i currentColor, brukt med <svg class="ikon"><use href="#i-…"/></svg>.
  const IKONER = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="i-kalender" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></symbol>
    <symbol id="i-klokke" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>
    <symbol id="i-sted" viewBox="0 0 24 24"><path d="M12 21s7-6.4 7-11.8A7 7 0 0 0 5 9.2C5 14.6 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></symbol>
    <symbol id="i-del" viewBox="0 0 24 24"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12v7.5h14V12"/></symbol>
    <symbol id="i-lenke" viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></symbol>
    <symbol id="i-kort" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h4"/></symbol>
    <symbol id="i-pose" viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/></symbol>
    <symbol id="i-regn" viewBox="0 0 24 24"><path d="M7 15.5a4.5 4.5 0 1 1 1.3-8.8A5.5 5.5 0 0 1 18.8 9a3.3 3.3 0 0 1-.8 6.5H7Z"/><path d="M8 18.5l-1 2M12 18.5l-1 2M16 18.5l-1 2"/></symbol>
    <symbol id="i-hjul" viewBox="0 0 24 24"><circle cx="12" cy="4.5" r="1.7"/><path d="M11 8v6h5l2 5"/><path d="M8.5 10.5a5.5 5.5 0 1 0 7.8 7"/></symbol>
    <symbol id="i-bil" viewBox="0 0 24 24"><path d="M4 16v-4l2-5h12l2 5v4H4ZM4 16v2.5M20 16v2.5M4 12h16"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/></symbol>
    <symbol id="i-hold" viewBox="0 0 24 24"><path d="M6 3.5h12v17l-6-4-6 4v-17Z"/></symbol>
    <symbol id="i-hund" viewBox="0 0 24 24"><path d="M6 20v-6l-2-3 3-4h3l1 2h5l3 3v8M10 20v-4h5v4"/></symbol>
    <symbol id="i-kopier" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></symbol>
    <symbol id="i-pluss" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
    <symbol id="i-hake" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
    <symbol id="i-skriv" viewBox="0 0 24 24"><path d="M7 8V3.5h10V8M7 17H4.5V9.5A1.5 1.5 0 0 1 6 8h12a1.5 1.5 0 0 1 1.5 1.5V17H17M7 14h10v6.5H7z"/></symbol>
    <symbol id="i-post" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></symbol>
    <symbol id="i-sok" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></symbol>
    <symbol id="i-skann" viewBox="0 0 24 24"><path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15M4 12h16"/></symbol>
    <symbol id="i-liste" viewBox="0 0 24 24"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1.2"/><circle cx="4.8" cy="12" r="1.2"/><circle cx="4.8" cy="17.5" r="1.2"/></symbol>
    <symbol id="i-kvittering" viewBox="0 0 24 24"><path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4v-17Z"/><path d="M9 8.5h6M9 12h6M9 15.5h3"/></symbol>
    <symbol id="i-signal" viewBox="0 0 24 24"><path d="M5 19v-2M9.5 19v-5M14 19v-8M18.5 19V6"/></symbol>
    <symbol id="i-bjelle" viewBox="0 0 24 24"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2ZM10 20.5a2 2 0 0 0 4 0"/></symbol>
  </svg>`;

  // FELLES PÅ ALLE FLATENE: menyen på mobil, skissemerket, flatefanen og fasen (før eller etter markedet).
  const FLATER = [["index.html", "Markedet", "publikum"], ["pa-markedet.html", "På markedet", "telefon"], ["arrangor.html", "Arrangøren", "arrangor"], ["bonde.html", "Bonden", "bonde"], ["ellers.html", "Andre steder", "ellers"]];
  const felles = ({ side, fase = false } = {}) => {
    // Fasen settes fra adressen: ?tilstand=etter er etter markedet.
    const etter = new URLSearchParams(location.search).get("tilstand") === "etter";
    document.documentElement.dataset.fase = etter ? "etter" : "for";
    const bar = `<nav class="flatebar" aria-label="Flatene i skissen"><b>Blomstermarked</b><div class="flateliste">${FLATER.map(([h, n, s], i) =>
      `<a href="${h}${etter && s !== "telefon" ? "?tilstand=etter" : ""}"${s === side ? ' aria-current="page"' : ""}><span>${i + 1}</span>${n}</a>`).join("")}</div>${fase ? `<div class="fasebryter" role="group" aria-label="Vis markedet"><button type="button" data-fase="for" aria-pressed="${!etter}">Før</button><button type="button" data-fase="etter" aria-pressed="${etter}">Etter</button></div>` : ""}<button type="button" class="nullstill" data-nullstill>Begynn på nytt</button></nav>`;
    const hopp = $(".hopplenke");
    if (hopp) hopp.insertAdjacentHTML("afterend", bar); else document.body.insertAdjacentHTML("afterbegin", bar);
    $$(".fasebryter button").forEach(b => b.addEventListener("click", () => {
      const u = new URL(location.href);
      if (b.dataset.fase === "etter") u.searchParams.set("tilstand", "etter"); else u.searchParams.delete("tilstand");
      location.href = u.toString();
    }));
    document.body.insertAdjacentHTML("afterbegin", IKONER);
    const menyknapp = $(".menyknapp"), meny = $("#hovedmeny");
    if (menyknapp) {
      const lukk = () => { meny.classList.remove("apen"); menyknapp.setAttribute("aria-expanded", "false"); };
      menyknapp.addEventListener("click", () => menyknapp.setAttribute("aria-expanded", String(meny.classList.toggle("apen"))));
      document.addEventListener("keydown", e => { if (e.key === "Escape" && meny.classList.contains("apen")) { lukk(); menyknapp.focus(); } });
      document.addEventListener("click", e => { if (!e.target.closest(".meny")) lukk(); });
    }
    const merke = $(".skissemerke"), mk = $(".skisseknapp");
    mk?.addEventListener("click", () => mk.setAttribute("aria-expanded", String(merke.classList.toggle("apen"))));
    $$("[data-nullstill]").forEach(b => b.addEventListener("click", nullstill));
    // Flatefanen ruller den aktive fanen inn i bildet på smale skjermer.
    const aktiv = $(".flatebar [aria-current]");
    if (aktiv) {
      const rad = aktiv.parentElement, r = rad.getBoundingClientRect(), a = aktiv.getBoundingClientRect();
      if (a.right > r.right) rad.scrollLeft += a.right - r.right + 16;
    }
  };

  // Liten beskjed nederst som forsvinner av seg selv. Leses opp.
  let beskjedTid;
  const beskjed = tekst => {
    let b = $("#beskjed");
    if (!b) { b = document.createElement("p"); b.id = "beskjed"; b.className = "beskjed"; b.setAttribute("role", "status"); document.body.append(b); }
    b.textContent = tekst; b.classList.add("vis");
    clearTimeout(beskjedTid); beskjedTid = setTimeout(() => b.classList.remove("vis"), 2600);
  };

  // Et hode flyr fra der man trykket til målet (runden, kurven). Bare med bevegelse.
  const fly = (fra, til) => {
    if (rolig || !fra || !til) return;
    const a = fra.getBoundingClientRect(), b = til.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const k = fra.cloneNode(true);
    k.className = "flyr"; k.removeAttribute("id");
    Object.assign(k.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(k);
    k.animate([{ translate: "0 0", scale: 1, opacity: 1 }, { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px`, scale: .4, opacity: .2 }],
      { duration: 650, easing: "cubic-bezier(.5,0,.2,1)" }).onfinish = () => k.remove();
  };

  const epostOk = v => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.trim());

  // KORTET for markedet der det vises ellers: forsiden («Det skjer»), arrangørens forhåndsvisning og bondens side.
  // Et marked skiller seg fra hendelsene til én bonde ved at det har flere ansikter, og hodene fra flere bønder i klyngen.
  const markedskort = ({ navn = marked.navn, dag = "15", mnd = "mai", ukedag = "lør", sted = "Bryne torg", tid = "10–13", lenke = "index.html", bs = iPlan().map(x => x.bonde) } = {}) => {
    const hoder = bs.flatMap(b => { const h = varerFor(b).filter(v => v.hode).slice(0, 2).map(v => v.hode); return h.length ? h : [bonder[b].hode]; }).slice(0, 9);
    return `<a class="markedskort" href="${lenke}">
      <span class="mk-bilde"><span class="klynge">${hoder.map(h => `<span><img src="${h}" alt="" loading="lazy"></span>`).join("")}</span>
        <span class="datomerke"><b>${esc(dag)}</b>${esc(mnd)}<i>${esc(ukedag)}</i></span></span>
      <span class="mk-tekst"><span class="typemerke">Marked</span><b class="mk-navn">${esc(navn)}</b><span class="mk-sted">${esc(sted)}, kl. ${esc(tid)}</span>
        <span class="fjesrad">${bs.slice(0, 6).map(b => ansikt(b)).join("")}<span class="fjesantall">${bs.length} bønder</span></span></span>
    </a>`;
  };

  return { NOKKEL, rolig, $, $$, marked, bonder, varer, typer, flertall, vare, varerFor, t, lagre, standFor, iPlan, kr, tall, pris, esc, bilde, ansikt, stempel, qr, torgplan, felles, beskjed, fly, epostOk, markedskort, H, B, G };
})();

// Mockup for retning «Plukket»: data og felles biter.
// Alt ligger i nettleseren (localStorage). Ingenting sendes noe sted.

const BILDE = "../assets/blomst/";
const DOMENE = "blomsterkollektivet.no";

// Forslagene fra designreviewen kan slås av og på, så de kan sammenlignes med dagens utgave.
// ?forslag=1 eller ?forslag=0 i adressen setter valget.
const forslagParam = new URLSearchParams(location.search).get("forslag");
if (forslagParam) localStorage.setItem("bk-forslag", forslagParam);
const FORSLAG = localStorage.getItem("bk-forslag") === "1";
document.documentElement.classList.toggle("forslag", FORSLAG);
// Ord for tilstandene. Forslaget bruker ett ordpar overalt.
const ORD = FORSLAG ? { bestilt: "betalt", ny: "ikke betalt", plan: "planlagt" } : { bestilt: "bestilt", ny: "ikke betalt", plan: "planlagt" };

// status: apent (kan bestilles) · kommer (kan planlegges) · planlagt (innhold ikke klart)
const slipp = [
  { id: "april", navn: "Aprilslippet", om: "Hardføre ettårige, de første staudene og Scoop-serien", status: "apent", sendes: "uke 17", pakkes: "ca. 19. april" },
  { id: "mai", navn: "Maislippet", om: "Sommerblomster som vil ha varme", status: "kommer", apner: "1. mars", sendes: "uke 21", pakkes: "ca. 17. mai" },
  { id: "juni", navn: "Junislippet", om: "Sene sorter til høstbuketten", status: "planlagt", sendes: "uke 24" },
];

// Art er nivået over sort. Dyrkeråd og levetid hører til arten og deles av alle sortene.
const arter = [
  { id: "scabiosa-atropurpurea", latin: "Scabiosa atropurpurea", norsk: "Sørgeskabiosa", levetid: "ettårig", hoyde: "70–90 cm", avstand: "25–30 cm", om: "Runde, tette blomster på lange, stive stilker. Blomstrer fra juli til frosten kommer." },
  { id: "centaurea-cyanus", latin: "Centaurea cyanus", norsk: "Kornblomst", levetid: "ettårig", hoyde: "60–80 cm", avstand: "20–25 cm", om: "Hardfør og rask. Tåler å komme tidlig ut." },
  { id: "calendula-officinalis", latin: "Calendula officinalis", norsk: "Ringblomst", levetid: "ettårig", hoyde: "40–60 cm", avstand: "25 cm", om: "Lett å lykkes med. Blomstrer lenge og tåler kjølige netter." },
  { id: "nigella-damascena", latin: "Nigella damascena", norsk: "Jomfru i det grønne", levetid: "ettårig", hoyde: "40–60 cm", avstand: "15–20 cm", om: "Blomster i et slør av grønt, og fine frøkapsler etterpå." },
  { id: "scabiosa-caucasica", latin: "Scabiosa caucasica", norsk: "Skabiosa", levetid: "flerårig", hoyde: "60–80 cm", avstand: "30–40 cm", om: "Store, flate blomster på lang stilk. Kommer igjen år etter år." },
  { id: "knautia-macedonica", latin: "Knautia macedonica", norsk: "Knautia", levetid: "flerårig", hoyde: "60–80 cm", avstand: "40 cm", om: "Små knapper som danser over bedet hele sommeren." },
  { id: "cosmos-bipinnatus", latin: "Cosmos bipinnatus", norsk: "Pyntekorg", levetid: "ettårig", hoyde: "90–120 cm", avstand: "30–40 cm", om: "Luftig og villig. Blomstrer til frosten." },
  { id: "zinnia-elegans", latin: "Zinnia elegans", norsk: "Zinnia", levetid: "ettårig", hoyde: "70–90 cm", avstand: "25–30 cm", om: "Elsker varme. Holder lenge i vase." },
  { id: "xerochrysum-bracteatum", latin: "Xerochrysum bracteatum", norsk: "Stråblomst", levetid: "ettårig", hoyde: "80–100 cm", avstand: "30 cm", om: "Papiraktige blomster som kan tørkes." },
  { id: "rudbeckia-hirta", latin: "Rudbeckia hirta", norsk: "Sommersolhatt", levetid: "ettårig", hoyde: "60–80 cm", avstand: "30 cm", om: "Varme farger fra høysommer til høst." },
  { id: "callistephus-chinensis", latin: "Callistephus chinensis", norsk: "Sommerasters", levetid: "ettårig", hoyde: "60–70 cm", avstand: "25 cm", om: "Sen og fyldig. Redder buketten i september." },
];

// id er også bildenavnet. slipp: { slippId: "" } betyr sluppet. En tekst betyr at sorten kommer senere i det slippet.
const sorter = [
  { id: "blackberry", art: "scabiosa-atropurpurea", serie: "Scoop", sort: "Blackberry Scoop", farge: "nesten svart", tone: "mork", pris: 69, slipp: { april: "" }, tekst: "Nesten svart i knopp, dyp vinrød når den åpner seg." },
  { id: "dark-cherry", art: "scabiosa-atropurpurea", serie: "Scoop", sort: "Dark Cherry Scoop", farge: "mørk kirsebærrød", tone: "mork", pris: 69, slipp: { april: "" }, tekst: "Dyp kirsebærrød med lyse støvbærere som små nåler i en pute." },
  { id: "raspberry", art: "scabiosa-atropurpurea", serie: "Scoop", sort: "Raspberry Scoop", farge: "bringebær", tone: "rod", pris: 69, slipp: { april: "" }, tekst: "Bringebærrosa og tett som en pompong." },
  { id: "candy", art: "scabiosa-atropurpurea", serie: "Scoop", sort: "Candy Scoop", farge: "sukkertøyrosa", tone: "rosa", pris: 69, slipp: { april: "" }, tekst: "Sukkertøyrosa med lysere midte." },
  { id: "lavender", art: "scabiosa-atropurpurea", serie: "Scoop", sort: "Lavender Scoop", farge: "lavendel", tone: "lilla", pris: 69, slipp: { april: "" }, tekst: "Kjølig lavendel. Fin sammen med både mørke og lyse sorter." },
  { id: "coconut", art: "scabiosa-atropurpurea", serie: "Scoop", sort: "Coconut Scoop", farge: "hvit", tone: "lys", pris: 69, slipp: { april: "" }, tekst: "Hvit med et grønnskjær i midten." },
  { id: "marshmallow", art: "scabiosa-atropurpurea", serie: "Scoop", sort: "Marshmallow Scoop", farge: "blek rosa", tone: "rosa", pris: 69, slipp: { april: "mars" }, tekst: "Blek rosa som går mot hvitt i kantene." },
  { id: "milky", art: "scabiosa-atropurpurea", serie: "Scoop", sort: "Milky Scoop", farge: "krem", tone: "lys", pris: 69, slipp: { april: "mars" }, tekst: "Kremhvit og luftig." },
  { id: "kornblomst", art: "centaurea-cyanus", sort: "Blue Boy", farge: "kornblå", tone: "bla", pris: 39, slipp: { april: "" }, tekst: "Den klassiske blå." },
  { id: "ringblomst", art: "calendula-officinalis", sort: "Indian Prince", farge: "oransje", tone: "varm", pris: 39, slipp: { april: "" }, tekst: "Varm oransje som lyser opp en bukett." },
  { id: "nigella", art: "nigella-damascena", sort: "Miss Jekyll", farge: "lyseblå", tone: "bla", pris: 39, slipp: { april: "" }, tekst: "Lyseblå stjerner." },
  { id: "nigella-hvit", art: "nigella-damascena", sort: "Albion", farge: "hvit", tone: "lys", pris: 39, slipp: { april: "mars" }, tekst: "Hvit, med mørke frøkapsler etterpå." },
  { id: "fama", art: "scabiosa-caucasica", sort: "Fama", farge: "blåfiolett", tone: "bla", pris: 49, slipp: { april: "" }, tekst: "Stor og blåfiolett." },
  { id: "knautia", art: "knautia-macedonica", sort: "Mars Midget", farge: "vinrød", tone: "rod", pris: 49, slipp: { april: "mars", mai: "" }, tekst: "Vinrøde knapper på lav, tett plante." },
  { id: "purity", art: "cosmos-bipinnatus", sort: "Purity", farge: "hvit", tone: "lys", pris: 39, slipp: { mai: "" }, tekst: "Ren hvit." },
  { id: "sensation", art: "cosmos-bipinnatus", sort: "Sensation", farge: "rosa", tone: "rosa", pris: 39, slipp: { mai: "" }, tekst: "Rosa med mørkere øye." },
  { id: "zinnia-korall", art: "zinnia-elegans", sort: "Oklahoma Salmon", farge: "korall", tone: "varm", pris: 39, slipp: { mai: "" }, tekst: "Korallrosa." },
  { id: "zinnia-queen", art: "zinnia-elegans", sort: "Queen Lime Red", farge: "rød og lime", tone: "rod", pris: 39, slipp: { mai: "" }, tekst: "Støvet rød med limegrønn midte." },
  { id: "evighet", art: "xerochrysum-bracteatum", sort: "Silvery Rose", farge: "sølvrosa", tone: "rosa", pris: 39, slipp: { mai: "" }, tekst: "Sølvrosa som holder fargen tørket." },
  { id: "solhatt", art: "rudbeckia-hirta", sort: "Cappuccino", farge: "gul og brun", tone: "varm", pris: 39, slipp: { mai: "" }, tekst: "Gul med brent brun midte." },
  { id: "asters-lilla", art: "callistephus-chinensis", sort: "Matsumoto Blue", farge: "lilla", tone: "lilla", pris: 39, slipp: { mai: "" }, tekst: "Lilla med gult øye." },
  { id: "asters-rod", art: "callistephus-chinensis", sort: "Matsumoto Red", farge: "rød", tone: "rod", pris: 39, slipp: { mai: "" }, tekst: "Klar rød." },
];

// Ferdige pakker: en rekkefølge av sorter som gjentas til pakken har 3, 6 eller 12 plugger.
const ferdigePakker = {
  april: [
    { navn: "Scoop", om: "Runde, tette skabiosa i seks farger. Selges bare som pakke.", ids: ["blackberry", "candy", "coconut", "dark-cherry", "lavender", "raspberry"] },
    { navn: "Blått og hvitt", om: "Kjølig og lett, fra tidlig sommer.", ids: ["kornblomst", "coconut", "nigella", "fama", "lavender"] },
    { navn: "Litt av alt", om: "Én av hver så langt det rekker. En god start hvis du ikke vet.", ids: ["blackberry", "kornblomst", "candy", "ringblomst", "coconut", "nigella", "lavender", "fama", "raspberry", "dark-cherry"] },
  ],
  mai: [
    { navn: "Sommerbuketten", om: "Alt du trenger til buketter fra juli til frost.", ids: ["purity", "zinnia-korall", "asters-lilla", "sensation", "evighet", "solhatt", "zinnia-queen", "asters-rod"] },
    { navn: "Rosa og korall", om: "Myke, varme farger.", ids: ["sensation", "zinnia-korall", "evighet"] },
  ],
};
const STORRELSER = [3, 6, 12];
const pakkeInnhold = (pakke, antall) => Array.from({ length: antall }, (_, i) => pakke.ids[i % pakke.ids.length]);

const toner = [["", "Alle"], ["mork", "Mørke"], ["rod", "Røde"], ["rosa", "Rosa"], ["lilla", "Lilla"], ["bla", "Blå"], ["lys", "Lyse"], ["varm", "Varme"]];

const FRAKT = 99;
const MINSTE = 3;

const finn = id => sorter.find(s => s.id === id);
const finnArt = id => arter.find(a => a.id === id);
const finnSlipp = id => slipp.find(s => s.id === id);
const bilde = id => `${BILDE}${id}.webp`;
// Bilde av hele planten ligger på arten og arves av sortene. Zinnia mangler, for å vise hvordan et tomt felt ser ut.
const medPlantebilde = new Set(["scabiosa-atropurpurea", "centaurea-cyanus", "calendula-officinalis", "nigella-damascena", "scabiosa-caucasica", "knautia-macedonica", "cosmos-bipinnatus", "xerochrysum-bracteatum", "rudbeckia-hirta", "callistephus-chinensis"]);
const plantebilde = art => (medPlantebilde.has(art.id) ? `../assets/plante/${art.id}.webp` : null);
const alfabetisk = (a, b) => a.norsk.localeCompare(b.norsk, "nb");
const iSlipp = sid => sorter.filter(s => sid in s.slipp).sort((a, b) => alfabetisk(finnArt(a.art), finnArt(b.art)));
const erSluppet = (sort, s) => s.status === "apent" && sort.slipp[s.id] === "";
// Sorter som bare selges i ferdig pakke. I butikken er dette en bryter per sort i hvert slipp.
const kunIPakke = sort => sort.serie === "Scoop";
const statusTekst = s => (s.status === "apent" ? "Åpent" : s.status === "kommer" ? `Åpner ${s.apner}` : "Planlagt");

// Navn: sorter i en serie heter bare sortsnavnet. Andre får artsnavnet foran.
const navn = s => (s.serie ? s.sort : `${finnArt(s.art).norsk} ‘${s.sort}’`);
const kortNavn = s => (s.serie ? s.sort.replace(` ${s.serie}`, "") : s.sort);
const undertekst = s => (s.serie ? `${finnArt(s.art).norsk.toLowerCase()}, ${s.farge}` : s.farge);
const slug = tekst => tekst.toLowerCase().replace(/[æå]/g, "a").replace(/ø/g, "o").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Adressene slik de blir i butikken, og filene som viser dem i mockupen.
const artSti = a => `blomst/${a.id}`;
const sortSti = s => `blomst/${s.art}/${slug(s.sort)}`;
const artSide = a => `art.html?id=${a.id}`;
const sortSide = s => `sort.html?id=${s.id}`;
const qr = sti => `qr/${sti.replace(/^blomst\//, "").replace("/", "__")}.svg`;

// Kundens brett per slipp. Et innslag er enten en enkeltplugg { id, s } eller en ferdig pakke { pakke, n, s }.
// pakke er plassen i ferdigePakker for slippet, n er størrelsen, s er bestilt, ny eller plan.
const demo = {
  ny: () => ({ april: [], mai: [] }),
  bestilt: () => ({
    april: [{ pakke: 0, n: 6, s: "bestilt" }, { id: "ringblomst", s: "bestilt" }, { id: "nigella", s: "bestilt" }],
    mai: [{ pakke: 1, n: 3, s: "plan" }, { id: "purity", s: "plan" }, { id: "purity", s: "plan" }],
  }),
};
const LAGER = "bk-brett-3";
const demoNavn = () => localStorage.getItem("bk-demo") || "bestilt";
function hentBrett() {
  try {
    const lagret = JSON.parse(localStorage.getItem(LAGER));
    if (lagret) return lagret;
  } catch {}
  return demo[demoNavn()]();
}
const lagreBrett = alle => localStorage.setItem(LAGER, JSON.stringify(alle));
const rang = { bestilt: 0, ny: 1, plan: 2 };
function leggInnslag(alle, sid, innslag) {
  const brett = (alle[sid] ||= []);
  brett.push(innslag);
  brett.sort((a, b) => rang[a.s] - rang[b.s]);
  lagreBrett(alle);
  return innslag;
}
const leggPaBrett = (alle, sid, id) => leggInnslag(alle, sid, { id, s: erSluppet(finn(id), finnSlipp(sid)) ? "ny" : "plan" });
const leggPakke = (alle, sid, pakke, n) => leggInnslag(alle, sid, { pakke, n, s: finnSlipp(sid).status === "apent" ? "ny" : "plan" });

// Hva et innslag inneholder og koster. En pakke teller som n plugger.
const sorterI = (sid, x) => ("pakke" in x ? pakkeInnhold(ferdigePakker[sid][x.pakke], x.n) : [x.id]);
const prisFor = (sid, x) => sorterI(sid, x).reduce((sum, id) => sum + finn(id).pris, 0);
const pluggerI = x => x.n || 1;
const tell = (brett = []) => Object.fromEntries(["bestilt", "ny", "plan"].map(s => [s, brett.filter(x => x.s === s).reduce((sum, x) => sum + pluggerI(x), 0)]));
const antallPaBrett = alle => Object.values(alle).flat().filter(x => x.s !== "plan").reduce((sum, x) => sum + pluggerI(x), 0);
// «2 Blue Boy, 1 Coconut …»
function innholdTekst(sid, x) {
  const antall = new Map();
  for (const id of sorterI(sid, x)) antall.set(id, (antall.get(id) || 0) + 1);
  return [...antall].map(([id, n]) => `${n} ${kortNavn(finn(id))}`).join(", ");
}

// Merker som viser hvilke slipp en sort er med i.
const slippMerker = sort => Object.keys(sort.slipp).map(sid => {
  const s = finnSlipp(sid);
  return `<span class="merke ${erSluppet(sort, s) ? "apent" : ""}">${s.navn.replace("slippet", "")}</span>`;
}).join("");

// Én rad i katalogen (blomstersiden og artssiden).
const katalogRad = s => `<a class="rad" href="${sortSide(s)}" data-tone="${s.tone}">
  <img class="skygge" src="${bilde(s.id)}" alt="">
  <div class="navn">${navn(s)}<small>${s.farge}</small></div>
  <span class="merker ui">${slippMerker(s)}</span>
  <span class="pris">${s.pris} kr</span>
  <span class="pil">→</span>
</a>`;

// Merkelapp med QR-kode til en art eller en sort.
const merkelapp = (tittel, under, sti) => `<div class="etikett"><img src="${qr(sti)}" alt="QR-kode"><div><b>${tittel}</b><i>${under}</i><span>${DOMENE}/${sti}</span></div></div>`;

// Ett slipp, brukt på forsiden og slippsiden.
function slippBlokk(s, alle) {
  const innhold = iSlipp(s.id);
  const sluppet = innhold.filter(x => erSluppet(x, s));
  const t = tell(alle[s.id]);
  const mitt = ["bestilt", "ny", "plan"].filter(k => t[k]).map(k => `${t[k]} ${ORD[k]}`).join(", ");
  // Forslag: blek betyr bare «ikke sluppet ennå». Et slipp som ikke har åpnet vises i full farge.
  const blek = x => (FORSLAG ? s.status === "apent" && !erSluppet(x, s) : !erSluppet(x, s));
  const hoder = innhold.map(x => `<a href="${sortSide(x)}" class="${blek(x) ? "venter" : ""}"><img class="skygge" src="${bilde(x.id)}" alt="">${kortNavn(x)}${s.status === "apent" && x.slipp[s.id] ? `<small>${x.slipp[s.id]}</small>` : ""}</a>`).join("");
  const antall = s.status === "apent" ? `${sluppet.length} sluppet, ${innhold.length - sluppet.length} kommer` : `${innhold.length} sorter så langt`;
  const knapp = s.status === "apent" ? `<a class="knapp" href="brett.html?slipp=${s.id}">${t.bestilt ? "Fyll på brettet" : "Plukk fra slippet"}</a>` : `<a class="knapp lys" href="brett.html?slipp=${s.id}">Planlegg</a>`;
  return `<section class="slipp" id="${s.id}">
    <div>
      <span class="ui status ${s.status}">${statusTekst(s)}</span>
      <h2>${s.navn}</h2>
      <p class="om">${s.om}</p>
      <dl>
        <div><dt>Sendes</dt><dd>${s.sendes}</dd></div>
        ${s.pakkes ? `<div><dt>Åpent til</dt><dd>vi begynner å pakke, ${s.pakkes}</dd></div>` : ""}
        ${mitt ? `<div><dt>Ditt brett</dt><dd>${mitt}</dd></div>` : ""}
      </dl>
    </div>
    <div>
      ${innhold.length ? `<div class="hoder">${hoder}</div><div class="slipp-bunn"><p>${antall}</p>${knapp}</div>` : `<p class="tomt">Innholdet er ikke klart ennå.</p><div class="slipp-bunn"><p>Vi sier fra når slippet er klart til å planlegges.</p><a class="knapp lys" href="#">Si fra til meg</a></div>`}
    </div>
  </section>`;
}

// Fargefilter over en liste med rader. Skjuler også gruppeoverskrifter som blir tomme.
function fargefilter(filter, rader, iBruk) {
  filter.innerHTML = toner.filter(([t]) => !t || iBruk.has(t)).map(([t, n], i) => `<button data-t="${t}" class="${i ? "" : "on"}">${n}</button>`).join("");
  filter.onclick = e => {
    const tone = e.target.dataset.t;
    if (tone === undefined) return;
    for (const b of filter.children) b.classList.toggle("on", b === e.target);
    for (const rad of rader.querySelectorAll(".rad")) rad.hidden = !!tone && rad.dataset.tone !== tone;
    for (const gruppe of rader.querySelectorAll(".gruppe")) {
      let synlig = false;
      for (let el = gruppe.nextElementSibling; el && !el.classList.contains("gruppe"); el = el.nextElementSibling) synlig ||= !el.hidden;
      gruppe.hidden = !synlig;
    }
  };
}

// Filter med flere felt, brukt der ett fargevalg ikke holder. Innen et felt holder det at ett valg treffer.
// På tvers må alle felt treffe. fasetter: [{ id, navn, valg: [[verdi, tekst]] }]. Radene må ha data-<id>
// med én eller flere verdier skilt med mellomrom. valgt kan sendes inn for å beholde valgene når radene tegnes på nytt.
const FARGEPRIKK = { mork: "#3B1F2B", rod: "#B3263B", rosa: "#E69AB3", lilla: "#9B7FC9", bla: "#6F8FD9", lys: "#FFFFFF", varm: "#EFA02A" };
function filterlinje(boks, rader, fasetter, valgt = {}) {
  for (const f of fasetter) valgt[f.id] ||= new Set();
  const treffer = rad => fasetter.every(f => !valgt[f.id].size || (rad.dataset[f.id] || "").split(" ").some(v => valgt[f.id].has(v)));
  function tegn() {
    const alle = [...rader.querySelectorAll(".rad")];
    for (const rad of alle) rad.hidden = !treffer(rad);
    for (const gruppe of rader.querySelectorAll(".gruppe")) {
      let synlig = false;
      for (let el = gruppe.nextElementSibling; el && !el.classList.contains("gruppe"); el = el.nextElementSibling) synlig ||= !el.hidden;
      gruppe.hidden = !synlig;
    }
    const synlige = alle.filter(rad => !rad.hidden).length;
    const aktive = fasetter.reduce((sum, f) => sum + valgt[f.id].size, 0);
    boks.innerHTML = `<button class="filterknapp" data-apne aria-expanded="${boks.classList.contains("apen")}">Filter${aktive ? ` (${aktive})` : ""}</button>
      <div class="fasetter">${fasetter.map(f => `<div class="fasett"><span class="dus">${f.navn}</span>${f.valg.map(([v, t]) => `<button data-f="${f.id}" data-v="${v}" class="${valgt[f.id].has(v) ? "on" : ""}" aria-pressed="${valgt[f.id].has(v)}">${f.id === "tone" ? `<i style="background:${FARGEPRIKK[v]}"></i>` : ""}${t}</button>`).join("")}</div>`).join("")}</div>
      <div class="filterstatus"><span>${aktive ? `${synlige} av ${alle.length}` : `${alle.length} i alt`}</span>${aktive ? `<button class="lenke" data-nullstill>Nullstill</button>` : ""}</div>
      ${synlige ? "" : `<p class="tomt">Ingenting passer med alle valgene.</p>`}`;
  }
  boks.onclick = e => {
    const knapp = e.target.closest("button");
    if (!knapp) return;
    if ("apne" in knapp.dataset) boks.classList.toggle("apen");
    else if ("nullstill" in knapp.dataset) for (const f of fasetter) valgt[f.id].clear();
    else valgt[knapp.dataset.f].has(knapp.dataset.v) ? valgt[knapp.dataset.f].delete(knapp.dataset.v) : valgt[knapp.dataset.f].add(knapp.dataset.v);
    tegn();
  };
  tegn();
}

// Første slipp slik det ble bestemt 2026-12-16: tretten Scoop-sorter, solgt i pakker på 3, 6 og 12 plugger av samme sort.
// Brukes av index.html og scoop.html. kommer.html har sin egen liste med alle 36 sortene fra avstemningen.
// Fargeordene er oversatt fra Danzigers beskrivelser. Siste tall er antall brett à 104 plugger i bestillingen, se docs/import-scoop.md.
const scoopSlipp = {
  pris: 75,
  // Fast frakt per bestilling, med mva. Satt av Marte 2026-12-16.
  frakt: 79,
  rabatt: { 3: 0, 6: .05, 12: .1 },
  serier: [
    { navn: "Scoop", om: "Den vanlige. Blomster på 6–7 cm.", sorter: [
      ["banana", "Banana", "lys gul", 1], ["marshmallow", "Marshmallow", "rosa og hvit", 2], ["candy", "Candy", "rosa", 1], ["lavender", "Lavender", "pastell lavendel", 1],
      ["raspberry-ripple", "Raspberry Ripple", "klar rød", 1], ["red-velvet", "Red Velvet", "mørk lilla", 1], ["sweet-cherry", "Sweet Cherry", "mørk lilla", 1]] },
    { navn: "Focal Scoop", om: "De største. Blomster på 8–10 cm.", sorter: [["focal-white", "White", "hvit", 1], ["focal-popsicle", "Popsicle", "sterk rosa", 1]] },
    { navn: "Bon Bon Scoop", om: "Helt fylte og kulerunde, 6–10 cm. Slipper ikke pollen.", sorter: [
      ["bonbon-french-vanilla", "French Vanilla", "hvit med rosa skjær", 3], ["bonbon-sweetness", "Sweetness", "lys lavendel", 1], ["bonbon-punch", "Punch", "rosa og hvit", 1]] },
    { navn: "Hoop Scoop", om: "Tofarget, 6 cm.", sorter: [["hoop-strawberry", "Strawberry", "rosa og hvit", 1]] },
  ].map(serie => ({ ...serie, sorter: serie.sorter.map(([id, navn, farge, brett]) => ({ id, navn, farge, brett, fulltNavn: serie.navn === "Scoop" ? `${navn} Scoop` : `${serie.navn} ${navn}` })) })),
};
const scoopSorter = scoopSlipp.serier.flatMap(s => s.sorter);
const scoopHode = id => `../assets/scoop/${id}.webp`;
// Prisen for en pakke i hele kroner. Seks plugger med 5 % rabatt er 427,50 og vises som 428.
const scoopPakkepris = n => Math.round(n * scoopSlipp.pris * (1 - scoopSlipp.rabatt[n]));

// Fontvalg i mockupen. Fontene lastes fra Google Fonts når de velges.
const SERIF = ", Georgia, serif";
const GROTESK = '"Schibsted Grotesk", system-ui, sans-serif';
// Allo ligger lokalt i assets/fonter/allo (OFL). "allo" er et helt tema i plukket.css, ikke bare et fontbytte.
const ALLO = '"Allo", system-ui, sans-serif';
const fonter = {
  goudy: { navn: "Sorts Mill Goudy (den første)", titler: '"Sorts Mill Goudy"' + SERIF, tekst: '"Sorts Mill Goudy"' + SERIF, grunn: "18px" },
  newsreader: { navn: "Newsreader", last: "Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600", titler: '"Newsreader"' + SERIF, tekst: '"Newsreader"' + SERIF, grunn: "18.5px" },
  literata: { navn: "Literata", last: "Literata:ital,opsz,wght@0,7..72,400..600;1,7..72,400..600", titler: '"Literata"' + SERIF, tekst: '"Literata"' + SERIF, grunn: "16.5px" },
  fraunces: { navn: "Fraunces", last: "Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600", titler: '"Fraunces"' + SERIF, tekst: '"Fraunces"' + SERIF, grunn: "17px" },
  vollkorn: { navn: "Vollkorn", last: "Vollkorn:ital,wght@0,400..600;1,400..600", titler: '"Vollkorn"' + SERIF, tekst: '"Vollkorn"' + SERIF, grunn: "18px" },
  blandet: { navn: "Newsreader + Grotesk", last: "Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&family=Schibsted+Grotesk:ital,wght@0,400..600;1,400..600", titler: '"Newsreader"' + SERIF, tekst: GROTESK, grunn: "16px" },
  grotesk: { navn: "Bare Grotesk", last: "Schibsted+Grotesk:ital,wght@0,400..600;1,400..600", titler: GROTESK, tekst: GROTESK, grunn: "16px" },
  // Standard fra 2026-12-15: Allo i alt, med rolige titler (vekt 600, litt rund). Butikken skal romme flere merker og være nøytral selv.
  allo: { navn: "Allo, rolig (standard)", titler: ALLO, tekst: ALLO, sans: ALLO, grunn: "16.5px" },
  // Slik Allo var satt opp 2026-12-11: tunge, helt runde titler. Samme tema, andre verdier (data-stil="rund").
  "allo-rund": { navn: "Allo, tung og rund (før)", tema: "allo", stil: "rund", titler: ALLO, tekst: ALLO, sans: ALLO, grunn: "16.5px" },
  "allo-serif": { navn: "Newsreader + Allo", last: "Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600", titler: '"Newsreader"' + SERIF, tekst: ALLO, sans: ALLO, grunn: "16.5px" },
  // Forslag 2026-12-16, etter at Marte ikke var fornøyd med Allo. Samme oppsett som Allo (tema "allo"), bare en annen skrift.
  schibsted: { navn: "Schibsted Grotesk", tema: "allo", last: "Schibsted+Grotesk:ital,wght@0,400..900;1,400..900", titler: GROTESK, tekst: GROTESK, sans: GROTESK, grunn: "16.5px" },
  albert: { navn: "Albert Sans", tema: "allo", last: "Albert+Sans:ital,wght@0,100..900;1,100..900", titler: '"Albert Sans", system-ui, sans-serif', tekst: '"Albert Sans", system-ui, sans-serif', sans: '"Albert Sans", system-ui, sans-serif', grunn: "16.5px" },
  familjen: { navn: "Familjen Grotesk", tema: "allo", last: "Familjen+Grotesk:ital,wght@0,400..700;1,400..700", titler: '"Familjen Grotesk", system-ui, sans-serif', tekst: '"Familjen Grotesk", system-ui, sans-serif', sans: '"Familjen Grotesk", system-ui, sans-serif', grunn: "17px" },
  bricolage: { navn: "Bricolage Grotesque", tema: "allo", last: "Bricolage+Grotesque:opsz,wght@12..96,200..800", titler: '"Bricolage Grotesque", system-ui, sans-serif', tekst: '"Bricolage Grotesque", system-ui, sans-serif', sans: '"Bricolage Grotesque", system-ui, sans-serif', grunn: "16.5px" },
  "serif-grotesk": { navn: "Newsreader i titler, Schibsted i tekst", tema: "allo", stil: "serif", last: "Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&family=Schibsted+Grotesk:ital,wght@0,400..900;1,400..900", titler: '"Newsreader"' + SERIF, tekst: GROTESK, sans: GROTESK, grunn: "16.5px" },
};
// ?font=allo i adressen velger font, på samme måte som ?forslag=1.
// Nøkkelen fikk nytt navn da standarden ble byttet 2026-12-15, så gamle valg i nettleseren ikke skjuler den nye.
const FONTNOKKEL = "bk-font-2";
const fontFraAdresse = new URLSearchParams(location.search).get("font");
if (fontFraAdresse in fonter) localStorage.setItem(FONTNOKKEL, fontFraAdresse);
const fontNavn = () => (localStorage.getItem(FONTNOKKEL) in fonter ? localStorage.getItem(FONTNOKKEL) : "allo");
function brukFont(id) {
  const f = fonter[id];
  const rot = document.documentElement.style;
  for (const [variabel, verdi] of [["--titler", f.titler], ["--tekst", f.tekst], ["--sans", f.sans], ["--grunn", f.grunn]]) verdi ? rot.setProperty(variabel, verdi) : rot.removeProperty(variabel);
  // Fontprøvesiden viser alle temaene side om side og skal ikke ha ett av dem på hele siden.
  if (!("fontprove" in document.documentElement.dataset)) {
    document.documentElement.dataset.tema = f.tema || id;
    document.documentElement.dataset.stil = f.stil || "";
  }
  if (f.last && !document.getElementById(`font-${id}`)) document.head.insertAdjacentHTML("beforeend", `<link id="font-${id}" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${f.last}&display=swap">`);
}

// Snittblomster hos én bonde, brukt av bonde.html og foresporsel.html.
// Alt er eksempeldata: bonden, sesongene, sorteringene, prisene, antallene og leveringen.
const snittbonde = { navn: "Kari", sted: "Toten", om: "Snittblomster på friland fra juni til frosten kommer.", levering: "Hentes på gården tirsdag og torsdag. Utkjøring til Oslo for 250 kr.", utkjoring: 250, bunt: 10 };
const MND = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
const MAANED = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];
const NAA = { mnd: 6, uke: 28 };
// sesong: månedene (0 til 11) sorten vanligvis finnes. priser: én per sortering, [per stilk, per bunt], uten mva.
// antall: omtrent hvor mange stilker bonden har denne uken. 0 betyr i sesong, men ikke denne uken.
const snitt = [
  { id: "kornblomst", sesong: [5, 6], priser: [[8, 70]], antall: 120 },
  { id: "nigella", sesong: [5, 6], priser: [[10, 90]], antall: 60 },
  { id: "ringblomst", sesong: [5, 6, 7, 8, 9], priser: [[8, 70]], antall: 80 },
  { id: "fama", sesong: [5, 6, 7], priser: [[20, 180]], antall: 25 },
  { id: "knautia", sesong: [5, 6, 7, 8, 9], priser: [[10, 90]], antall: 0 },
  { id: "purity", sesong: [6, 7, 8], priser: [[12, 105], [9, 80]], antall: 90 },
  { id: "sensation", sesong: [6, 7, 8], priser: [[12, 105], [9, 80]], antall: 70 },
  { id: "zinnia-korall", sesong: [6, 7, 8], priser: [[16, 140], [12, 105], [8, 70]], antall: 40 },
  { id: "zinnia-queen", sesong: [6, 7, 8], priser: [[16, 140], [12, 105], [8, 70]], antall: 30 },
  { id: "blackberry", sesong: [6, 7, 8], priser: [[18, 160], [14, 125]], antall: 50 },
  { id: "solhatt", sesong: [7, 8], priser: [[14, 125], [10, 90]], antall: 0 },
  { id: "evighet", sesong: [7, 8], priser: [[9, 80]], antall: 0 },
  { id: "asters-lilla", sesong: [7, 8], priser: [[14, 125], [10, 90]], antall: 0 },
];
const finnSnitt = id => snitt.find(x => x.id === id);
const sorteringNavn = i => `${i + 1}. sortering`;
// Forespørselen ligger i nettleseren. Uten lagret forespørsel vises et eksempel midt i en dialog.
// linjer er siste sendte versjon. sendtAv har godtatt den ved å sende, og den andre må godta for at det er avtalt.
const FORESPORSEL = "bk-foresporsel-2";
const eksempelForesporsel = () => ({
  status: "sendt",
  versjon: 2,
  sendtAv: "bonde",
  endringer: ["Skabiosa ‘Fama’: 10 til 8 stilker"],
  linjer: [
    { id: "zinnia-korall", s: 0, enhet: "bunt", n: 2 },
    { id: "purity", s: 0, enhet: "bunt", n: 1 },
    { id: "fama", s: 0, enhet: "stilk", n: 8 },
  ],
  meldinger: [
    { fra: "butikk", tekst: "Hei! Vi har bryllup lørdag og trenger dette til torsdag. Har du flere zinnia enn det som står?" },
    { fra: "system", tekst: "Butikken sendte forespørselen." },
    { fra: "bonde", tekst: "Hei! Zinnia har jeg nok av, du kan få fire bunter om du vil. Fama har jeg ikke ti av, bare åtte." },
    { fra: "system", tekst: "Kari sendte en endring. Skabiosa ‘Fama’: 10 til 8 stilker." },
  ],
});
function hentForesporsel() {
  try {
    const lagret = JSON.parse(localStorage.getItem(FORESPORSEL));
    if (lagret) return lagret;
  } catch {}
  return eksempelForesporsel();
}
const lagreForesporsel = f => localStorage.setItem(FORESPORSEL, JSON.stringify(f));
const linjePris = l => l.n * finnSnitt(l.id).priser[l.s][l.enhet === "bunt" ? 1 : 0];

// Logoforsøk i Allo, se logo.html. "standard" følger fonten som er valgt, resten er alltid Allo.
const logoer = {
  standard: { navn: "Som nå", topp: true, hvorfor: "Ordmerket slik det står i dag. Følger fonten som er valgt." },
  vekt: { navn: "Tung og lett", topp: true, hvorfor: "To ord, to vekter. Hold over den, så bytter de plass." },
  sma: { navn: "Små bokstaver", topp: true, hvorfor: "Ett ord, tungt og helt rundt. Det enkleste, og det som tåler best å bli lite." },
  stablet: { navn: "Stablet", topp: true, hvorfor: "To linjer. Passer på esker, etiketter og i kvadratiske flater." },
  blomst: { navn: "Blomst som o", topp: true, hvorfor: "Den første o-en er et blomsterhode, og det byttes ut. Logoen kan følge slippet eller sesongen." },
  brett: { navn: "Brettet som merke", topp: true, hvorfor: "Åtte groper, to er plantet. Merket kan stå alene som ikon." },
  vokser: { navn: "Vokser", topp: true, hvorfor: "Vekten øker bokstav for bokstav, fra tynn til tung." },
  stempel: { navn: "Stempel", hvorfor: "Rundt merke til klistrelapper, esketeip og profilbilde." },
  bk: { navn: "Monogram", hvorfor: "Til det aller minste: nettleserfanen og app-ikonet." },
  // Runde 2: leker med det Allo selv kan. "bruker" sier hvilken funksjon i fonten som er i sving.
  hale: { runde: 2, navn: "Hale på l", topp: true, bruker: "alternativ l med hale (cv03)", hvorfor: "De tre l-ene får en liten hale nederst, som spirer. Samme ord, mer hånd." },
  iblomst: { runde: 2, navn: "Blomst på i-en", topp: true, bruker: "i uten prikk (ı)", hvorfor: "Prikken over i-en er et blomsterhode. Mindre og roligere enn blomst som o." },
  prikker: { runde: 2, navn: "Prikk som o", topp: true, bruker: "sirkelrund o ved full rundhet", hvorfor: "O-ene er fargeprikker. Trykkvennlig søster av nr. 4: virker uten bilde og i få farger." },
  springer: { runde: 2, navn: "Springer ut", topp: true, bruker: "rundhet og vekt i bevegelse", hvorfor: "Fra tynn og kantet til tung og rund, som en knopp som åpner seg. I toppen skjer det én gang når siden lastes." },
  eng: { runde: 2, navn: "Eng", topp: true, bruker: "vekt per bokstav, i bevegelse", hvorfor: "Vekten ruller gjennom ordet som vind i en eng. I toppen står bølgen stille til du holder over." },
  skra: { runde: 2, navn: "Rett og skrå", topp: true, bruker: "tegnet skråsnitt", hvorfor: "«Blomster» står tungt og rett, «kollektivet» lettere og skrått." },
  aar: { runde: 2, navn: "Årgang", topp: true, bruker: "hevede tall (sups)", hvorfor: "Årstallet som hevet tall. Passer på frøposer og esker, der årgangen betyr noe." },
  pil: { runde: 2, navn: "Med piler", bruker: "piler som oppstår når man skriver ->", hvorfor: "Ordmerke med undertekst. Pilene tegner fonten selv." },
  kryss: { runde: 2, navn: "Bonde ✕ bonde", bruker: "symbolet ✕ fra fonten", hvorfor: "Signatur for et slipp to bønder lanserer sammen. Bytt navnene, så virker den for alle." },
  b: { runde: 2, navn: "b med blomst", bruker: "tung og rund b", hvorfor: "Ikon. Stammen er b-en, blomsten er buen." },
};
// Bare blomster med farge: en hvit forsvinner mot papiret.
const logoBlomster = ["ringblomst", "sensation", "kornblomst", "zinnia-korall"];
let logoTeller = 0;
function logo(id, blomst = logoBlomster[Math.floor(Math.random() * logoBlomster.length)]) {
  const bokstaver = "blomsterkollektivet";
  const sirkel = `sirkel-${++logoTeller}`;
  const inni = {
    standard: "Blomster<i>kollektivet</i>",
    vekt: "<b>Blomster</b><i>kollektivet</i>",
    sma: bokstaver,
    stablet: "<b>Blomster</b><i>kollektivet</i>",
    blomst: `Bl<img src="${bilde(blomst)}" alt="o">msterkollektivet`,
    brett: `<span class="groper">${"<i></i>".repeat(8)}</span>${bokstaver}`,
    vokser: [...bokstaver].map((b, i) => `<span style="font-weight:${Math.round(180 + (i * 720) / (bokstaver.length - 1))}">${b}</span>`).join(""),
    stempel: `<svg viewBox="0 0 200 200" role="img" aria-label="Blomsterkollektivet"><defs><path id="${sirkel}-o" d="M28,100 A72,72 0 0 1 172,100"/><path id="${sirkel}-u" d="M16.5,100 A83.5,83.5 0 0 0 183.5,100"/></defs><circle cx="100" cy="100" r="97" fill="none" stroke="currentColor" stroke-width="2.5"/><text><textPath href="#${sirkel}-o" startOffset="50%">BLOMSTERKOLLEKTIVET</textPath></text><text><textPath href="#${sirkel}-u" startOffset="50%">PLUGGER OG FRØ</textPath></text><circle cx="22.5" cy="100" r="2.2" fill="currentColor"/><circle cx="177.5" cy="100" r="2.2" fill="currentColor"/><image href="${bilde(blomst)}" x="46" y="46" width="108" height="108"/></svg>`,
    bk: "bk",
    hale: "Blomsterkollektivet",
    iblomst: `Blomsterkollekt<span class="i">ı<img src="${bilde(blomst)}" alt=""></span>vet`,
    prikker: `bl<i class="o"></i>msterk<i class="o"></i>llektivet`,
    springer: bokstaver,
    eng: [...bokstaver].map((b, i) => `<span style="--i:${i}">${b}</span>`).join(""),
    skra: "<b>Blomster</b><i>kollektivet</i>",
    aar: `${bokstaver}<sup>27</sup>`,
    pil: `${bokstaver}<small>frø -&gt; plugg -&gt; bukett</small>`,
    kryss: `<small>${bokstaver}</small><b>Marte</b><span class="x">✕</span><b>Fjola</b>`,
    b: `b<img src="${bilde(blomst)}" alt="">`,
  }[id];
  return id === "standard" ? inni : `<span class="logo ${id}" aria-label="Blomsterkollektivet">${inni}</span>`;
}
const logoFraAdresse = new URLSearchParams(location.search).get("logo");
if (logoFraAdresse in logoer && logoer[logoFraAdresse].topp) localStorage.setItem("bk-logo", logoFraAdresse);
const logoNavn = () => (logoer[localStorage.getItem("bk-logo")]?.topp ? localStorage.getItem("bk-logo") : "standard");
brukFont(fontNavn());

// Topp, bunn og mockup-verktøy. Kalles én gang per side.
// Første versjon handler om slipp, venteliste og handel. Frø og snitt er skjult: fro.html, bonde.html og foresporsel.html finnes, men det lenkes ikke til dem.
// `meny` er "butikk" (slipp, blomster, brett) eller "for": før første slipp åpner finnes bare landingssiden og ventesiden.
// Adressen er en plassholder til vi har en e-postkasse.
const KONTAKT = "hei@blomsterkollektivet.no";
function ramme(her, meny = "butikk") {
  const lenke = (href, tekst, id, ekstra = "") => `<a href="${href}" class="${her === id ? "her" : ""} ${ekstra}">${tekst}</a>`;
  const menyer = {
    butikk: () => `${lenke("slipp.html", "Slipp", "slipp")}${lenke("blomst.html", "Blomster", "blomst")}${lenke("index.html#vi", "Om oss", "om", "skjul")}<a href="brett.html?slipp=april" class="${her === "brett" ? "her" : ""}">Brettet mitt <span class="antall" id="navAntall">${antallPaBrett(hentBrett())}</span></a>`,
    for: () => `${lenke("scoop.html", "Scoop", "scoop")}${lenke("index.html#slik", "Slik fungerer det", "slik", "skjul")}${lenke("index.html#bonder", "For blomsterbønder", "bonder")}${lenke("index.html#vi", "Om oss", "om", "skjul")}`,
  };
  const bunn = meny === "for"
    ? `<a href="index.html#bonder">For blomsterbønder</a><a href="#">Personvern</a><a href="mailto:${KONTAKT}">${KONTAKT}</a>`
    : `<a href="#">Frakt og levering</a><a href="#">Vilkår</a><a href="#">Nyhetsbrev</a><a href="#">Kontakt</a>`;
  document.body.insertAdjacentHTML("afterbegin", `<header class="top">
    <a class="mark" href="index.html">${logo(logoNavn())}</a>
    <nav class="ui">${menyer[meny]()}</nav>
  </header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer>
    <a class="mark" href="index.html">${logo(logoNavn())}</a>
    <nav class="ui dus">${bunn}</nav>
  </footer>
  <div class="mock-nav"><a href="../index.html">Oversikt</a>${[["ny", "ny kunde"], ["bestilt", "har bestilt"]].map(([id, tekst]) => `<button data-demo="${id}" class="${demoNavn() === id ? "on" : ""}">${tekst}</button>`).join("")}<select id="fontvalg" aria-label="Font">${Object.entries(fonter).map(([id, f]) => `<option value="${id}" ${fontNavn() === id ? "selected" : ""}>${f.navn}</option>`).join("")}</select><button data-forslag class="${FORSLAG ? "on" : ""}">Forslag ${FORSLAG ? "på" : "av"}</button></div>`);
  document.querySelector(".mock-nav").onclick = e => {
    if ("forslag" in e.target.dataset) {
      const url = new URL(location.href);
      url.searchParams.set("forslag", FORSLAG ? "0" : "1");
      location.href = url;
      return;
    }
    const valgt = e.target.dataset.demo;
    if (!valgt) return;
    localStorage.setItem("bk-demo", valgt);
    localStorage.removeItem(LAGER);
    location.reload();
  };
  document.getElementById("fontvalg").onchange = e => {
    localStorage.setItem(FONTNOKKEL, e.target.value);
    brukFont(e.target.value);
  };
  const vi = document.getElementById("vi");
  if (vi) vi.innerHTML = omOss(vi.dataset.tekst);
}

// Hvem vi er, på forsiden og ventesiden. Martes tekst er hennes egen formulering. Fjolas bygger på det hun skriver på blomivase.no.
// Portrettene hentes fra assets/folk/<id>.jpg. Finnes ikke filen, vises en tom ramme med forbokstaven.
// Begge rammene er like store og stående. `fokus` sier hvilket utsnitt av et liggende bilde som vises. `insta` er kontoen på Instagram.
const folk = [
  // Utsnittet setter Marte helt i høyre kant, så bare halve kroppen er med og resten er hagen.
  { id: "marte", navn: "Marte", merke: "Blomster i Byen", insta: "blomsteribyen", fokus: "26% 50%", om: "Driver urban blomstergård midt i den tetteste trehusbyen i Stavanger." },
  { id: "fjola", navn: "Fjola", merke: "Blom i vase", insta: "blomivase", fokus: "50% 50%", om: "Driver blomstergård på Jæren og dyrker på lag med naturen, fra frø til vase." },
];
// `tekst` er valgfri og står under overskriften. Sidene setter den med data-tekst på seksjonen.
function omOss(tekst = "") {
  return `<div><h2>Om oss</h2>${tekst ? `<p class="omtekst">${tekst}</p>` : ""}</div>
    <div class="to">${folk.map(f => `<div>
      <span class="portrett" data-initial="${f.navn[0]}"><img src="../assets/folk/${f.id}.jpg" alt="${f.navn}" style="object-position:${f.fokus}" onerror="this.remove()"></span>
      <h3>${f.navn} <i>· ${f.merke}</i></h3><p>${f.om}</p>
      <a class="insta ui" href="https://www.instagram.com/${f.insta}/" target="_blank" rel="noopener" aria-label="${f.merke} på Instagram, @${f.insta}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>@${f.insta}</a>
    </div>`).join("")}</div>`;
}

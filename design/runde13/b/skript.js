// Runde 13, løp B «Bøndene». Alt som er interaktivt på forsiden. Ingenting sendes eller lagres: skissen viser bare hvordan det virker.
// Siden kan leses og brukes uten skriptet. Da vises tilstanden «åpner snart», alt innhold står synlig, og menyen står åpen.
{
  const rot = document.documentElement;
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!rolig) rot.classList.add("fester"); // tegningene vaier, og engen nederst vokser opp (se blaatrykk.css)

  // TILSTANDEN. Med ?tilstand=apent er Scoop åpent med frist om 12 dager. Fristen er funnet på og regnes fra i dag, så skissen alltid viser et dropp som haster.
  const DAG = 864e5, IGJEN = 12;
  const frist = new Date(Date.now() + IGJEN * DAG);
  document.querySelectorAll("[data-frist]").forEach(e => { e.textContent = frist.toLocaleDateString("nb-NO", { day: "numeric", month: "long" }); });
  document.querySelectorAll("[data-igjen]").forEach(e => { e.textContent = `${IGJEN} dager`; });

  // MENYEN på mobil: én knapp som åpner lenkene. Escape og et valg lukker den.
  const meny = document.getElementById("meny"), menyknapp = meny.querySelector(".menyknapp");
  const settMeny = apen => { meny.classList.toggle("apen", apen); menyknapp.setAttribute("aria-expanded", apen); };
  menyknapp.addEventListener("click", () => settMeny(!meny.classList.contains("apen")));
  meny.querySelectorAll("nav a").forEach(a => a.addEventListener("click", () => settMeny(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && meny.classList.contains("apen")) { settMeny(false); menyknapp.focus(); } });
  document.addEventListener("click", e => { if (meny.classList.contains("apen") && !meny.contains(e.target)) settMeny(false); });

  // INNGANGENE i toppen velger «Jobb» eller «Hobby» i nyhetsbrevet på forhånd. Leseren kan endre det selv.
  const pamelding = document.getElementById("pamelding");
  document.querySelectorAll("[data-inngang]").forEach(a => a.addEventListener("click", () => {
    const valg = pamelding.querySelector(`input[name="hvem"][value="${a.dataset.inngang}"]`);
    if (valg) valg.checked = true;
  }));

  // FØLG EN BONDE. Bare e-post, ingen konto. Første gang skrives adressen inn. Etter det holder ett trykk for å følge en bonde til.
  // Samme bonde kan stå flere steder (kortet hennes og droppet hennes). Tilstanden deles, så alle viser det samme.
  const BONDER = { marte: { navn: "Blomster i Byen", hun: "Marte" }, fjola: { navn: "Blom i vase", hun: "Fjola" } };
  const folg = { epost: null, bonder: new Set() };
  const gyldig = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const IKON_KLOKKE = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 14V9a5 5 0 0 1 10 0v5l1.5 2h-13Z"/><path d="M8.3 17.5a1.9 1.9 0 0 0 3.4 0"/></svg>`;
  const IKON_HAKE = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="m6.5 10.2 2.4 2.4 4.6-5"/></svg>`;
  const folgbokser = [...document.querySelectorAll(".folg[data-bonde]")];
  folgbokser.forEach((boks, i) => {
    const b = BONDER[boks.dataset.bonde], id = `folg${i}`;
    const lang = boks.closest(".droppfolg"); // i droppet står navnet på knappen, på kortet hennes holder «Følg»
    boks.innerHTML = `
      <button type="button" class="folgknapp" aria-expanded="false" aria-controls="${id}-skjema"${lang ? "" : ` aria-label="Følg ${b.navn}"`}>${IKON_KLOKKE}${lang ? `Følg ${b.navn}` : "Følg"}</button>
      <form class="folgskjema" id="${id}-skjema" novalidate hidden>
        <label class="skjult" for="${id}-epost">E-postadressen din, for å følge ${b.navn}</label>
        <input type="email" id="${id}-epost" placeholder="E-postadressen din" autocomplete="email" aria-describedby="${id}-feil">
        <button class="knapp">Følg</button>
        <p class="feil" id="${id}-feil" aria-live="polite"></p>
        <p class="smatt">Ingen konto. Du melder deg av med ett trykk.</p>
      </form>
      <div class="folger" tabindex="-1" role="status" hidden></div>`;
    const knapp = boks.querySelector(".folgknapp"), skjema = boks.querySelector("form"), felt = skjema.querySelector("input"), feil = skjema.querySelector(".feil");
    knapp.addEventListener("click", () => {
      if (folg.epost) return folgBonde(boks);
      boks.dataset.apen = "";
      tegnFolg();
      felt.focus();
    });
    skjema.addEventListener("submit", e => {
      e.preventDefault();
      const v = felt.value.trim();
      const melding = !v ? "Skriv inn e-postadressen din." : !gyldig(v) ? "Sjekk e-postadressen. Den ser ikke riktig ut." : "";
      feil.textContent = melding;
      felt.setAttribute("aria-invalid", !!melding);
      if (melding) return felt.focus();
      folg.epost = v;
      folgBonde(boks);
    });
    // Escape lukker feltet og gir knappen tilbake.
    felt.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); delete boks.dataset.apen; tegnFolg(); knapp.focus(); } });
    boks.addEventListener("click", e => {
      if (!e.target.closest(".slutt-folg")) return;
      folg.bonder.delete(boks.dataset.bonde);
      tegnFolg();
      knapp.focus();
    });
  });
  function folgBonde(boks) {
    folg.bonder.add(boks.dataset.bonde);
    folgbokser.forEach(f => delete f.dataset.apen);
    tegnFolg(boks);
    const s = boks.querySelector(".folger");
    s.classList.remove("ny"); void s.offsetWidth; s.classList.add("ny");
    s.focus({ preventScroll: true });
  }
  function tegnFolg(ny) {
    folgbokser.forEach(boks => {
      const navn = boks.dataset.bonde, b = BONDER[navn], folger = folg.bonder.has(navn);
      const knapp = boks.querySelector(".folgknapp"), skjema = boks.querySelector("form"), s = boks.querySelector(".folger");
      knapp.hidden = folger || "apen" in boks.dataset;
      knapp.setAttribute("aria-expanded", "apen" in boks.dataset);
      skjema.hidden = folger || !("apen" in boks.dataset);
      s.hidden = !folger;
      if (folger && (boks === ny || !s.innerHTML)) {
        s.innerHTML = `${IKON_HAKE}<span>Du følger ${b.navn}. Vi sier fra til <b>${folg.epost.replace(/[<>&"]/g, "")}</b> når ${b.hun} åpner noe nytt.</span>
          <span class="valg"><a href="#folg">Se e-postene du får</a><button type="button" class="slutt-folg">Slutt å følge</button></span>`;
      }
      if (!folger) s.innerHTML = "";
    });
  }
  tegnFolg();

  // FANER: piltastene flytter mellom fanene, og fanen velges med en gang. Brukes for bondesiden og e-postene.
  function lagFaner(liste, velg) {
    const faner = [...liste.querySelectorAll('[role="tab"]')];
    const aktiver = (fane, fokus) => {
      faner.forEach(f => { const valgt = f === fane; f.setAttribute("aria-selected", valgt); f.tabIndex = valgt ? 0 : -1; });
      if (fokus) fane.focus();
      document.getElementById(fane.getAttribute("aria-controls")).setAttribute("aria-labelledby", fane.id);
      velg(fane);
    };
    faner.forEach((f, i) => {
      f.addEventListener("click", () => aktiver(f));
      f.addEventListener("keydown", e => {
        const til = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: faner.length - 1 }[e.key];
        if (til === undefined) return;
        e.preventDefault();
        aktiver(faner[(til + faner.length) % faner.length], true);
      });
    });
  }
  // Bytter bildet med en kort inntoning, så det ikke blinker.
  function byttBilde(img, src, alt, b, h) {
    if (img.getAttribute("src") === src) return;
    const sett = () => { img.src = src; img.alt = alt; img.width = b; img.height = h; };
    if (rolig) return sett();
    img.classList.add("bytter");
    setTimeout(() => { sett(); img.decode().catch(() => {}).finally(() => img.classList.remove("bytter")); }, 160);
  }

  // BONDESIDEN: ekte skjermbilder av skissen til Blomster i Byen. Toppen har tre oppsett i samme farger, og telefonen viser det samme på mobil.
  // Utsnittene b-bondeside-* er tatt fra bonde.html uten tema, og uten linjen med en dato for Scoop (se produktnotatet).
  const S = "../assets/skjerm/";
  const OPPSETT = {
    bue: [["b-bondeside-bue.webp", 2160, 1350, "Toppen på siden til Blomster i Byen i oppsettet Bue: navnet stort, Marte i en bue, og knappene Se åpent dropp, Følg og Del"], "b-bondeside-mobil-bue.webp"],
    bredt: [["b-bondeside-bredt.webp", 2160, 1350, "Toppen i oppsettet Bredt: et bilde fra hagen over hele bredden, og navnet i et kort over bildet"], "b-bondeside-mobil-bredt.webp"],
    logo: [["b-bondeside-logo.webp", 2160, 1350, "Toppen i oppsettet Logo: merket BiB i en rund ramme, navnet midtstilt, og tre bilder på rad under"], "b-bondeside-mobil-logo.webp"],
  };
  const DELER = {
    tilbud: ["b-bondeside-tilbud.webp", 2160, 1282, "Hos Blomster i Byen: seks måter å få blomster fra Marte på, pluggplanter, buketter, kurs, selvplukk, marked og åpen hage"],
    sesong: ["bondeside-sesong.webp", 1860, 1224, "Sesongen i Stavanger: når pluggene sendes, og når skabiosa, kosmos, zinnia og andre blomster står, måned for måned"],
    omtaler: ["bondeside-omtaler.webp", 1860, 1857, "Hva kundene sier: snittkarakter, omtaler av sorter og kurs, og svar fra Marte under omtalene"],
  };
  const scene = document.getElementById("scene"), sidebilde = document.getElementById("sidebilde"), mobilbilde = document.getElementById("mobilbilde"), vindu = scene.querySelector(".vindu");
  const oppsettValg = () => scene.querySelector('input[name="oppsett"]:checked').value;
  const visSide = fane => {
    scene.dataset.fane = fane;
    const [fil, b, h, alt] = fane === "toppen" ? OPPSETT[oppsettValg()][0] : DELER[fane];
    byttBilde(sidebilde, S + fil, alt, b, h);
    if (fane === "toppen") byttBilde(mobilbilde, S + OPPSETT[oppsettValg()][1], "", 780, 1688);
    vindu.scrollTop = 0;
  };
  lagFaner(document.querySelector(".faner"), f => visSide(f.dataset.fane));
  scene.querySelectorAll('input[name="oppsett"]').forEach(r => r.addEventListener("change", () => visSide("toppen")));
  scene.dataset.fane = "toppen";

  // E-POSTENE: skjermbilder av skissen til følg og varsler.
  const EPOSTER = {
    velkommen: [1011, "E-post fra Blomster i Byen via Blomsterkollektivet: Du følger nå Blomster i Byen. Du får e-post når Marte åpner et dropp, når fristen nærmer seg, og når hun legger ut kurs og dager i hagen."],
    apent: [1332, "E-post: Scoop er åpent. Fem blomsterhoder, sendes i april 2027, frakt 79 kroner, og knappen Se droppet."],
    frist: [1131, "E-post: Siste dager for Scoop. Tre dager igjen før fristen, og knappen Se droppet."],
    kurs: [1683, "E-post: Såkurs i drivhuset hos Blomster i Byen, med bilde fra et kurs, dato, sted, pris og plasser igjen."],
  };
  const epostbilde = document.getElementById("epostbilde"), epostkort = document.querySelector(".epostkort");
  lagFaner(document.querySelector(".epostvalg"), f => {
    const [h, alt] = EPOSTER[f.dataset.epost];
    byttBilde(epostbilde, `${S}b-epost-${f.dataset.epost}.webp`, alt, 900, h);
    epostkort.scrollTop = 0;
  });

  // BØNDENE ETTER TILBUD: en liten ekte utgave av kartet over bøndene. Ett trykk viser bare bøndene som har tilbudet, et trykk til viser alle.
  // Kortet «Er det deg?» står alltid. Med bare to bønder er svaret ofte «ingen ennå», og det sies rett ut.
  const TILBUD = { pluggplanter: "pluggplanter", buketter: "buketter", kurs: "kurs", selvplukk: "selvplukk", marked: "marked", "apen-hage": "åpen hage", bryllup: "bryllup og fest", gardsbutikk: "gårdsbutikk" };
  const tilbudsknapper = [...document.querySelectorAll(".tilbudsfilter button")], treff = document.getElementById("treff");
  const bondeliste = [...document.querySelectorAll(".bondekort > li[data-tilbud]")];
  tilbudsknapper.forEach(knapp => knapp.addEventListener("click", () => {
    const valgt = knapp.getAttribute("aria-pressed") === "true" ? null : knapp.dataset.tilbud;
    tilbudsknapper.forEach(k => k.setAttribute("aria-pressed", k.dataset.tilbud === valgt));
    let n = 0;
    bondeliste.forEach(li => {
      const har = !valgt || li.dataset.tilbud.split(" ").includes(valgt);
      if (har && li.hidden) { li.classList.remove("ny"); void li.offsetWidth; li.classList.add("ny"); }
      li.hidden = !har;
      li.querySelectorAll(".harliste li").forEach(t => t.classList.toggle("valgt", t.dataset.tilbud === valgt));
      if (har) n++;
    });
    treff.textContent = !valgt ? "2 bønder i Rogaland. Flere kommer."
      : n ? `${n === 1 ? "Én bonde har" : `${n} bønder har`} ${TILBUD[valgt]}. Flere kommer.`
      : `Ingen av bøndene har ${TILBUD[valgt]} ennå. Flere kommer.`;
  }));

  // Lenkene «Si fra til meg» lenger ned går til påmeldingen i toppen, med markøren i e-postfeltet.
  const brevepost = document.getElementById("brevepost");
  document.querySelectorAll("[data-til-pamelding]").forEach(a => a.addEventListener("click", e => {
    if (pamelding.hidden) return;
    e.preventDefault();
    scrollTo({ top: 0, behavior: rolig ? "auto" : "smooth" });
    brevepost.focus({ preventScroll: true });
  }));

  // SKISSEMERKET: på mobil står bare ordet, og et trykk viser resten.
  const merke = document.querySelector(".skissemerke"), merkeknapp = merke.querySelector("button");
  merkeknapp.addEventListener("click", () => { const apen = merke.classList.toggle("apen"); merkeknapp.setAttribute("aria-expanded", apen); });

  // NYHETSBREVET slik det er bygget: e-post og Jobb eller Hobby må fylles ut. Så takk, og et ønske for den som har ett. Ingenting sendes.
  // Takken står der skjemaet sto, og fokus flyttes dit, så den som bruker tastatur eller skjermleser ikke blir stående i et felt som er borte.
  const takk = document.getElementById("takk"), onske = document.getElementById("onske");
  const brevfeil = document.getElementById("brevfeil"), hvem = pamelding.querySelector(".jobbhobby");
  pamelding.addEventListener("submit", e => {
    e.preventDefault();
    const felt = pamelding.elements.epost, v = felt.value.trim(), valgt = pamelding.elements.hvem.value;
    const feilEpost = !v ? "Skriv inn e-postadressen din." : !gyldig(v) ? "Sjekk e-postadressen. Den ser ikke riktig ut." : "";
    const feilValg = valgt ? "" : "Velg om blomster er jobb eller hobby for deg.";
    felt.setAttribute("aria-invalid", !!feilEpost);
    hvem.setAttribute("aria-invalid", !!feilValg);
    brevfeil.textContent = feilEpost || feilValg;
    if (feilEpost) return felt.focus();
    if (feilValg) return pamelding.querySelector('input[name="hvem"]').focus();
    pamelding.hidden = true;
    takk.hidden = false;
    takk.focus({ preventScroll: true });
  });
  pamelding.querySelectorAll('input[name="hvem"]').forEach(r => r.addEventListener("change", () => { if (brevfeil.textContent.startsWith("Velg")) { brevfeil.textContent = ""; hvem.removeAttribute("aria-invalid"); } }));
  onske.addEventListener("submit", e => {
    e.preventDefault();
    const tekst = onske.elements.onske, feil = document.getElementById("onskefeil");
    feil.textContent = tekst.value.trim() ? "" : "Skriv ønsket ditt først.";
    if (feil.textContent) return tekst.focus();
    onske.hidden = true;
    document.getElementById("onsketakk").hidden = false;
    takk.focus({ preventScroll: true });
  });

  // INNTONING: innholdet toner inn første gang det kommer til syne. Med mindre bevegelse står alt der fra start (se blaatrykk.css).
  const ser = new IntersectionObserver(treff => treff.forEach(t => { if (t.isIntersecting) { t.target.classList.add("inne"); ser.unobserve(t.target); } }), { threshold: .1, rootMargin: "0px 0px -5% 0px" });
  document.querySelectorAll("[data-vis], #slutt").forEach(e => ser.observe(e));

  // Navnet på en blomst i droppkortet skyves inn hvis det ellers ville gått ut over kanten av skjermen (som på forsiden i Blåtrykk).
  const skyvInn = e => {
    const k = e.target.closest?.(".hodeknapp");
    if (!k) return;
    const s = k.querySelector(".navn"), kant = 10;
    const maal = () => {
      const r = s.getBoundingClientRect(), fra = parseFloat(s.style.getPropertyValue("--skyv")) || 0;
      s.style.setProperty("--skyv", `${Math.round(fra + (r.left < kant ? kant - r.left : r.right > innerWidth - kant ? innerWidth - kant - r.right : 0))}px`);
    };
    s.style.setProperty("--skyv", "0px");
    maal();
    setTimeout(maal, 300);
  };
  const droppkort = document.querySelector(".droppkort");
  droppkort.addEventListener("mouseover", skyvInn);
  droppkort.addEventListener("focusin", skyvInn);
}

// Runde 13, løp A, «Droppet». Alt her er pynt på en side som virker uten: uten skript vises «åpner snart», alle stegene i systemet og et tomt brett.
// Ingenting sendes noe sted. Tilstanden (?tilstand=apent) er satt på <html> i <head>.
{
  const rot = document.documentElement;
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const kr = n => `${n.toLocaleString("nb-NO")} kr`;
  const flere = (n, en, mange) => `${n} ${n === 1 ? en : mange}`;

  // FRISTEN i det åpne droppet. Funnet på: alltid 12 dager fram, som i skissene før.
  const DAG = 864e5;
  const frist = new Date(Date.now() + 12 * DAG);
  const dager = Math.max(0, Math.ceil((frist - Date.now()) / DAG));
  document.querySelectorAll("[data-dager]").forEach(e => { e.textContent = flere(dager, "dag", "dager"); });
  document.querySelectorAll("[data-tall]").forEach(e => { e.textContent = dager; });
  document.querySelectorAll("[data-dagord]").forEach(e => { e.textContent = dager === 1 ? "dag" : "dager"; });
  document.querySelectorAll("[data-frist]").forEach(e => { e.textContent = frist.toLocaleDateString("nb-NO", { day: "numeric", month: "long" }); });

  // MENYEN på mobil: en knapp som åpner og lukker. Escape og et trykk utenfor lukker den også.
  const felt = document.querySelector(".toppfelt"), menyknapp = document.getElementById("menyknapp");
  const meny = apen => { felt.classList.toggle("apen", apen); menyknapp.setAttribute("aria-expanded", apen); };
  menyknapp.addEventListener("click", () => meny(!felt.classList.contains("apen")));
  document.addEventListener("click", e => { if (!felt.contains(e.target) || e.target.closest(".meny a")) meny(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && felt.classList.contains("apen")) { meny(false); menyknapp.focus(); } });

  // BRETTET. Ekte tall fra Scoop: 75 kr per plugg, tre og tre av samme sort, frakt 79 kr per bestilling.
  // Rabatten regnes av alle pluggene til sammen. Trinnene er tallene i skissen av droppsiden og er ikke bestemt.
  // Brettet her har åtte plasser à tre plugger. Droppsiden har plass til flere.
  const PRIS = 75, ENHET = 3, FRAKT = 79, PLASSER = 8, STIGE = [[6, .05], [12, .1]];
  const SORTER = [
    ["banana", "Banana", "Scoop", "lys gul"], ["marshmallow", "Marshmallow", "Scoop", "rosa og hvit"], ["candy", "Candy", "Scoop", "rosa"],
    ["lavender", "Lavender", "Scoop", "pastell lavendel"], ["raspberry-ripple", "Raspberry Ripple", "Scoop", "klar rød"], ["red-velvet", "Red Velvet", "Scoop", "mørk lilla"],
    ["sweet-cherry", "Sweet Cherry", "Scoop", "mørk lilla"], ["focal-white", "White", "Focal Scoop", "hvit"], ["focal-popsicle", "Popsicle", "Focal Scoop", "sterk rosa"],
    ["bonbon-french-vanilla", "French Vanilla", "Bon Bon Scoop", "hvit med rosa skjær"], ["bonbon-sweetness", "Sweetness", "Bon Bon Scoop", "lys lavendel"],
    ["bonbon-punch", "Punch", "Bon Bon Scoop", "rosa og hvit"], ["hoop-strawberry", "Strawberry", "Hoop Scoop", "rosa og hvit"],
  ].map(([id, navn, serie, farge]) => ({ id, navn, serie, farge, fullt: serie === "Scoop" ? `${navn} Scoop` : `${serie} ${navn}` }));
  const sort = id => SORTER.find(s => s.id === id);
  const hode = id => `../../assets/blaatrykk/hoder/${id}.webp`;

  const valg = document.getElementById("sortvalg"), brett = document.getElementById("pluggbrett"), tom = document.getElementById("tom");
  const plasser = []; // sortene i rekkefølgen de er lagt i, én per plass (tre plugger)

  valg.innerHTML = SORTER.map(s => `<li><button type="button" class="sortknapp" data-id="${s.id}">
    <img src="${hode(s.id)}" alt="" width="200" height="200" loading="lazy"><b>${s.navn}</b><small>${s.serie} · ${s.farge}</small><span class="ant" aria-hidden="true"></span></button></li>`).join("");

  const tegn = ny => {
    const plugger = plasser.length * ENHET, varer = plugger * PRIS;
    const sats = STIGE.reduce((r, [fra, p]) => plugger >= fra ? p : r, 0);
    const avslag = Math.round(varer * sats), betale = plugger ? varer - avslag + FRAKT : 0;
    const fullt = plasser.length >= PLASSER;

    // Sortene: antallet står i et lite merke, og knappens navn sier hva et trykk gjør og hvor mange som ligger i brettet.
    valg.querySelectorAll(".sortknapp").forEach(k => {
      const s = sort(k.dataset.id), n = plasser.filter(id => id === s.id).length * ENHET;
      k.querySelector(".ant").textContent = n || "";
      k.setAttribute("aria-label", `Legg ${ENHET} ${s.fullt} i brettet, ${kr(ENHET * PRIS)}.${n ? ` ${n} i brettet nå.` : ""}`);
      k.setAttribute("aria-disabled", fullt);
    });

    // Brettet: fylte plasser er knapper som tar ut de tre pluggene. Tomme plasser er stiplede hull.
    brett.innerHTML = Array.from({ length: PLASSER }, (_, i) => {
      const id = plasser[i];
      if (!id) return `<span class="plass" aria-hidden="true"><i></i><i></i><i></i></span>`;
      return `<button type="button" class="plass${i === ny ? " ny" : ""}" data-i="${i}" aria-label="Ta ut ${ENHET} ${sort(id).fullt}">${`<img src="${hode(id)}" alt="">`.repeat(ENHET)}</button>`;
    }).join("");
    tom.disabled = !plasser.length;

    // Tallene.
    document.getElementById("antall").textContent = flere(plugger, "plugg", "plugger");
    document.getElementById("varer").textContent = kr(varer);
    document.getElementById("sats").textContent = `${Math.round(sats * 100)} %`;
    document.getElementById("avslag").textContent = avslag ? `−${kr(avslag)}` : "0 kr";
    document.getElementById("betale").textContent = kr(betale);
    document.querySelectorAll(".trinn li").forEach(li => li.classList.toggle("na", plugger >= +li.dataset.fra));

    // Dyttet: hvor lite som mangler til neste trinn.
    const neste = STIGE.find(([fra]) => plugger < fra);
    document.getElementById("dyttet").textContent =
      !plugger ? "Trykk på en blomst for å legge tre plugger i brettet."
      : fullt ? "Brettet er fullt her. I droppet er det plass til flere."
      : neste ? `${plugger} plugger i brettet. ${neste[0] - plugger} til, så får du ${Math.round(neste[1] * 100)} % rabatt på pluggene.`
      : `${plugger} plugger. Du har ${Math.round(sats * 100)} % rabatt på alle pluggene.`;
    document.getElementById("opplest").textContent = plugger ? `${flere(plugger, "plugg", "plugger")} i brettet. ${sats ? `${Math.round(sats * 100)} % rabatt. ` : ""}Å betale ${kr(betale)}.` : "Brettet er tomt.";
  };

  // Hodet flyr fra sorten til plassen i brettet, så man ser hvor det havner. Ikke med «mindre bevegelse».
  const fly = (fra, til) => {
    if (rolig || !til) return;
    const a = fra.getBoundingClientRect(), b = til.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) return; // brettet er ikke i bildet (på mobil kan det være rullet bort)
    const bilde = fra.cloneNode();
    bilde.className = "flyr";
    Object.assign(bilde.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(bilde);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = b.height / a.height;
    bilde.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx}px, ${dy - 40}px) scale(${(1 + s) / 2})`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0 }],
      { duration: 520, easing: "cubic-bezier(.3, .6, .3, 1)" }).finished.then(() => bilde.remove());
  };

  valg.addEventListener("click", e => {
    const k = e.target.closest(".sortknapp");
    if (!k || plasser.length >= PLASSER) return;
    plasser.push(k.dataset.id);
    tegn(plasser.length - 1);
    fly(k.querySelector("img"), brett.querySelector(`[data-i="${plasser.length - 1}"]`));
  });
  brett.addEventListener("click", e => {
    const p = e.target.closest("button.plass");
    if (!p) return;
    const i = +p.dataset.i;
    plasser.splice(i, 1);
    tegn();
    // Fokus blir i brettet, på plassen som rykket opp, eller på den før. Er brettet tomt, går det tilbake til sortene.
    (brett.querySelector(`[data-i="${Math.min(i, plasser.length - 1)}"]`) || valg.querySelector(".sortknapp")).focus();
  });
  tom.addEventListener("click", () => { plasser.length = 0; tegn(); valg.querySelector(".sortknapp").focus(); });
  tegn();

  // PLANTEBIBLIOTEKET: et lite søk i et utvalg av slektene. Det tåler skrivefeil som det ekte søket:
  // hvert ord i navnet sammenlignes med det som er skrevet, og opptil én feil per fire bokstaver er greit.
  // Skabiosa peker til bonden og droppet. Kjent tak: listen er ti slekter skrevet inn her, det ekte søket går mot hele biblioteket.
  const SLEKTER = [
    ["Skabiosa", "Scabiosa atropurpurea", "blaatrykk/hoder/red-velvet", "Scoop, Blomster i Byen"],
    ["Kosmos", "Cosmos bipinnatus", "blaatrykk/hoder/purity"],
    ["Zinnia", "Zinnia elegans", "blaatrykk/hoder/zinnia-korall"],
    ["Kornblomst", "Centaurea cyanus", "blaatrykk/hoder/kornblomst"],
    ["Ringblomst", "Calendula officinalis", "blaatrykk/hoder/ringblomst"],
    ["Jomfru i det grønne", "Nigella damascena", "blaatrykk/hoder/nigella"],
    ["Evighetsblomst", "Xerochrysum bracteatum", "blaatrykk/hoder/evighet"],
    ["Sommerasters", "Callistephus chinensis", "blomst/asters-lilla"],
    ["Sommersolhatt", "Rudbeckia hirta", "blomst/solhatt"],
    ["Knautia", "Knautia macedonica", "blomst/knautia"],
  ];
  const avstand = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  // Hvor godt ordet treffer: den beste avstanden mellom det som er skrevet og starten av et ord i navnet (like langt, eller én lenger eller kortere).
  const treffer = (q, navn) => Math.min(...navn.toLowerCase().split(/\s+/).flatMap(ord => [-1, 0, 1].map(k => avstand(q, ord.slice(0, Math.max(1, q.length + k))))));
  const sok = document.getElementById("plantesok"), treffliste = document.getElementById("treff");
  const visTreff = () => {
    const q = sok.value.trim().toLowerCase();
    const liste = !q ? SLEKTER.slice(0, 3) : SLEKTER
      .map(s => ({ s, d: Math.min(treffer(q, s[0]), treffer(q, s[1])) }))
      .filter(({ d }) => d <= Math.floor(q.length / 4))
      .sort((a, b) => a.d - b.d).slice(0, 3).map(({ s }) => s);
    treffliste.innerHTML = liste.length ? liste.map(([navn, latin, bilde, hvor]) => `<li><img src="../../assets/${bilde}.webp" alt="" width="40" height="40"><span><b>${navn}</b><i>${latin}</i></span>
      <span class="hvor">${hvor ? `<b>${hvor.split(", ")[0]}</b>${hvor.split(", ")[1]}` : "Ingen dropp ennå"}</span></li>`).join("")
      : `<li class="ingen">Ingen treff i utvalget her. Det ekte biblioteket har flere.</li>`;
  };
  sok.addEventListener("input", visTreff);
  visTreff();

  // FØLG: knappen veksler, og e-postene hun får blir tydelige. Ingenting lagres. Følg kommer i løpet av 2027.
  const folg = document.getElementById("folg"), folgknapp = document.getElementById("folgknapp");
  folgknapp.addEventListener("click", () => {
    const pa = folgknapp.getAttribute("aria-pressed") !== "true";
    folgknapp.setAttribute("aria-pressed", pa);
    folgknapp.textContent = pa ? "Du følger Blomster i Byen" : "Følg Blomster i Byen";
    folg.classList.toggle("pa", pa);
  });

  // SKISSEMERKET: et trykk legger det ned og viser hele setningen, et nytt trykk setter det tilbake.
  const merke = document.getElementById("skissemerke");
  merke.addEventListener("click", () => merke.setAttribute("aria-expanded", merke.getAttribute("aria-expanded") !== "true"));

  // PÅMELDINGEN slik den er bygget: e-post, «Jobb» eller «Hobby» (må velges), «Si fra til meg», og så «Takk» med et ønske.
  // Meldingene er sidens egne og på norsk. Ingenting sendes. Takken står der skjemaet sto, og fokus flyttes dit.
  const gyldig = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  document.querySelectorAll(".pamelding").forEach(skjema => {
    const epost = skjema.elements.epost, hvem = skjema.querySelector(".hvem"), feil = skjema.querySelector(".feil");
    const takk = skjema.nextElementSibling;
    const vis = (tekst, felt) => {
      feil.textContent = tekst; feil.hidden = !tekst;
      epost.setAttribute("aria-invalid", felt === epost);
      hvem.classList.toggle("mangler", felt === hvem);
      if (felt === epost) epost.focus(); else if (felt) hvem.querySelector("input").focus();
    };
    skjema.addEventListener("submit", e => {
      e.preventDefault();
      const v = epost.value.trim();
      if (!v) return vis("Skriv e-postadressen din.", epost);
      if (!gyldig(v)) return vis("Det ser ikke ut som en e-postadresse. Sjekk at den har @ og et domene.", epost);
      if (!skjema.elements.hvem.value) return vis("Velg om blomster er jobb eller hobby for deg.", hvem);
      vis("");
      skjema.hidden = true; takk.hidden = false; takk.focus({ preventScroll: true });
    });
    epost.addEventListener("input", () => { if (!feil.hidden) vis(""); });
    hvem.addEventListener("change", () => { if (!feil.hidden) vis(""); });
    const onske = takk.querySelector(".onske");
    onske.addEventListener("submit", e => {
      e.preventDefault();
      if (!onske.elements.onske.value.trim()) return onske.elements.onske.focus();
      onske.hidden = true; takk.querySelector(".onsketakk").hidden = false; takk.focus({ preventScroll: true });
    });
  });

  // Lenker som går til en påmelding: ruller dit, setter markøren i e-postfeltet, og velger «Jobb» der bonden er leseren.
  document.querySelectorAll("[data-til-skjema]").forEach(a => a.addEventListener("click", e => {
    const skjema = document.getElementById(a.dataset.tilSkjema);
    if (!skjema || skjema.hidden) return; // allerede påmeldt: lenken ruller bare dit
    e.preventDefault();
    if (a.dataset.hvem) skjema.elements.hvem.value = a.dataset.hvem;
    skjema.scrollIntoView({ behavior: rolig ? "auto" : "smooth", block: "center" });
    skjema.elements.epost.focus({ preventScroll: true });
  }));

  // Innholdet toner inn første gang det kommer til syne (stilen er i blaatrykk.css). Blomsterengen nederst vaier (.fester).
  if (!rolig) rot.classList.add("fester");
  const ser = new IntersectionObserver(treff => treff.forEach(t => { if (t.isIntersecting) { t.target.classList.add("inne"); ser.unobserve(t.target); } }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll("[data-vis], #slutt").forEach(e => ser.observe(e));
}

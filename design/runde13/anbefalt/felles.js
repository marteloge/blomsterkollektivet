// Runde 13, anbefalingen: det forsiden (index.html), «Alle dropp» (alle-dropp.html) og siden til et dropp (dropp.html) har felles.
// Fristen i et åpent dropp, menyen på mobil, droppkortene, påmeldingen og skissemerket. Lastes før sidens eget skript.
// Ingenting sendes noe sted i skissen.
{
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];

  // FRISTEN i et åpent dropp. Funnet på: alltid 12 dager fra i dag, som i de andre skissene.
  const DAGER = 12;
  const frist = new Date(Date.now() + DAGER * 864e5).toLocaleDateString("nb-NO", { day: "numeric", month: "long" });
  $$("[data-frist]").forEach(e => { e.textContent = frist; });
  $$("[data-dager]").forEach(e => { e.textContent = `${DAGER} dager`; });

  // MENYEN på mobil: én knapp som åpner og lukker lenkene. Escape og et trykk på en lenke lukker.
  const menyknapp = $(".menyknapp"), meny = $("#hovedmeny");
  const lukkMeny = () => { meny.classList.remove("apen"); menyknapp.setAttribute("aria-expanded", "false"); };
  menyknapp.addEventListener("click", () => { const apen = meny.classList.toggle("apen"); menyknapp.setAttribute("aria-expanded", String(apen)); });
  meny.addEventListener("click", e => { if (e.target.closest("a")) lukkMeny(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && meny.classList.contains("apen")) { lukkMeny(); menyknapp.focus(); } });
  document.addEventListener("click", e => { if (!e.target.closest(".meny")) lukkMeny(); });

  // DROPPKORTENE viser bare blomstene, og hele kortet går til siden til droppet. Der fylles brettet, og der lagres det (dropp.js).
  // Har leseren begynt på et brett i droppet, sier knappen det, så hun kan fortsette der hun slapp. Brettene huskes i nettleseren.
  let brettene = {};
  try { brettene = JSON.parse(localStorage.getItem("bk-runde13-brett"))?.brett || {}; } catch { /* uten lagring står knappen som den er */ }
  $$(".dkort").forEach(kort => {
    const n = brettene[$("h3", kort).textContent]?.plasser?.length;
    if (n) $$(".se-dropp", kort).forEach(k => { k.textContent = `Fortsett på brettet ditt (${n})`; });
  });
  // «Si fra når det åpner» går til påmeldingen nederst, med markøren i e-postfeltet.
  $$("[data-til-pamelding]").forEach(a => a.addEventListener("click", e => {
    const felt = $("#epost-bunn");
    if (!felt) return;
    e.preventDefault();
    $("#nyhetsbrev").scrollIntoView({ behavior: rolig ? "auto" : "smooth" });
    felt.focus({ preventScroll: true });
  }));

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
}

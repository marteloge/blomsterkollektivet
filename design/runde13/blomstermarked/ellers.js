// Blomstermarked, flate 5: der markedet vises ellers (ellers.html). Forsiden («Det skjer»), bondens side og kartet over bøndene.
{
  const { $, $$, t, lagre, bonder, varerFor, iPlan, standFor, tall, esc, ansikt, stempel, beskjed, marked, markedskort } = MK;
  MK.felles({ side: "ellers" });
  const G = "../assets/gard/";
  const plan = iPlan().map(x => x.bonde);
  const hoderFra = (bs, n) => bs.flatMap(b => { const h = varerFor(b).filter(v => v.hode).slice(0, 2).map(v => v.hode); return h.length ? h : [bonders(b).hode]; }).slice(0, n);
  const bonders = b => bonder[b];

  // 1. FORSIDEN: hendelsene som fotografier med hvit kant. Markedene har en klynge og en rad med ansikter i stedet for ett bilde.
  const H = [
    { type: "Kurs", navn: "Såkurs i drivhuset", dag: 13, mnd: "mars", ud: "lør", bilde: G + "kurs-drivhus.jpg", alt: "Folk rundt et arbeidsbord i et drivhus" },
    { type: "Marked", navn: "Plantemarked på Ullandhaug", dag: 17, mnd: "april", ud: "lør", bs: ["fjola", "straa", "haa", "sjo"], kommer: 186 },
    { type: "Kurs", navn: "Fra plugg til bukett", dag: 24, mnd: "april", ud: "lør", bilde: G + "kurs-bord.jpg", alt: "Kursdeltakere binder buketter" },
    { type: "Marked", navn: marked.navn, dag: 15, mnd: "mai", ud: "lør", bs: plan, kommer: marked.kommer + (t.kommer ? 1 : 0), lenke: "index.html", denne: true },
    { type: "Åpen hage", navn: "Åpen hage", dag: 6, mnd: "juni", ud: "søn", bilde: G + "hage-sti.jpg", alt: "Steinsti gjennom en hage full av blomster" },
    { type: "Buketter", navn: "Fredagsbuketten", dag: 2, mnd: "juli", ud: "fre", bilde: G + "bukett-kosmos.jpg", alt: "Kosmos i en vase" },
  ];
  $("#hendelser").innerHTML = H.map(h => h.bs
    ? `<li class="markedpolaroid${h.denne ? " denne" : ""}">
        <span class="polaroidflate"><span class="klynge">${hoderFra(h.bs, 7).map(s => `<span><img src="${s}" alt="" loading="lazy"></span>`).join("")}</span></span>
        <p class="dato"><b>${h.dag}</b>${h.mnd}<span>${h.ud}</span></p>
        <div><span class="type">Marked · ${h.bs.length} bønder</span><h4>${h.lenke ? `<a class="polaroidlenke" href="${h.lenke}">${esc(h.navn)}</a>` : esc(h.navn)}</h4>
        <p class="fjesrad">${h.bs.slice(0, 5).map(b => ansikt(b)).join("")}<span class="fjesantall">${tall(h.kommer)} kommer</span></p></div>
      </li>`
    : `<li><img src="${h.bilde}" alt="${esc(h.alt)}" loading="lazy"><p class="dato"><b>${h.dag}</b>${h.mnd}<span>${h.ud}</span></p><div><span class="type">${h.type}</span><h4>${esc(h.navn)}</h4></div></li>`).join("");

  // 2. BONDENS SIDE: Søra hagen, med markedene bonden står på.
  const sora = varerFor("sora");
  const tegnSide = () => {
    const kommer = !!t.kommer;
    $("#sidevindu").innerHTML = `
      <div class="vindulinje" aria-hidden="true"><i></i><i></i><i></i><span>blomsterkollektivet.no/sora-hagen</span></div>
      <div class="vinduinnhold">
        <div class="sv-hode">${ansikt("sora")}<div><p class="sv-navn">Søra hagen</p><p>Sølvi, Klepp · ${tall(bonder.sora.ig)} følgere</p></div><span class="sv-folger"><svg class="ikon" aria-hidden="true"><use href="#i-bjelle"/></svg>Du følger</span></div>
        <div class="sv-del">
          <h3 class="sv-tittel">Møt meg på marked</h3>
          <ul class="sv-markeder">
            <li>
              <p class="datomerke"><b>15</b>mai<i>lør</i></p>
              <div class="sv-om"><b>Vårmarked på Bryne torg</b><span>Plass ${standFor("sora") || 2} · kl. 10–13 · med ${plan.length - 1} andre bønder</span>
                <span class="sv-hoder" aria-label="Dette tar jeg med">${sora.slice(0, 4).map(v => v.hode ? `<img src="${v.hode}" alt="${esc(v.navn)}">` : "").join("")}<small>Dette tar jeg med</small></span></div>
              <div class="sv-valg"><button type="button" class="knapp liten-k" id="sv-kommer" aria-pressed="${kommer}">${kommer ? "Du kommer" : "Jeg kommer"}</button><a class="pil" href="index.html#stand-sora">Se markedet</a></div>
            </li>
            <li>
              <p class="datomerke"><b>8</b>mai<i>lør</i></p>
              <div class="sv-om"><b>Plantemarked i Egersund</b><span>Plass 4 · kl. 10–13 · med 4 andre bønder</span></div>
              <div class="sv-valg"><button type="button" class="knapp lett liten-k" data-ikke-tegnet>Jeg kommer</button></div>
            </li>
            <li class="sv-senere">
              <p class="datomerke"><b>4</b>sep<i>lør</i></p>
              <div class="sv-om"><b>Høstmarked på Bryne torg</b><span>Datoen er satt. Bøndene er ikke klare ennå.</span></div>
            </li>
          </ul>
          <p class="liten">Du følger Søra hagen, så vi har e-posten din. Ett trykk holder.</p>
        </div>
      </div>`;
  };

  // 3. KARTET: en tegning av kysten fra Randaberg til Egersund. Bøndene er ringer, markedet er et stempel med dato.
  const STED = { stille: [215, 70], marte: [282, 108], sjo: [196, 192], straa: [330, 182], rusk: [372, 214], sora: [222, 296], fjola: [312, 282], kvist: [425, 262], enga: [242, 432], haa: [300, 505], lyng: [392, 628] };
  const MARKED = [282, 360];
  const pst = ([x, y]) => `left:${x / 6}%;top:${y / 7}%`;
  const kart = $("#kartramme");
  kart.innerHTML = `
    <svg class="kart" viewBox="0 0 600 700" role="img" aria-label="Tegning av Jæren og Dalane med bøndene og markedet på Bryne torg">
      <rect class="hav" width="600" height="700"/>
      <path class="land" d="M232 -10H612V712H440L432 700C418 676 404 656 382 634C352 604 318 582 292 548C262 508 224 470 196 424C172 384 160 344 164 300C168 262 186 232 186 196C186 158 166 136 168 100C170 66 196 30 232 -10Z"/>
      <text class="by" x="300" y="86">Stavanger</text><text class="by" x="352" y="160">Sandnes</text><text class="by" x="342" y="424">Bryne</text><text class="by" x="306" y="672">Egersund</text>
      <text class="havtekst" x="30" y="560">Nordsjøen</text>
      <g class="kartlinjer">${plan.filter(b => STED[b]).map(b => `<path d="M${STED[b][0]} ${STED[b][1]}Q${(STED[b][0] + MARKED[0]) / 2 + 30} ${(STED[b][1] + MARKED[1]) / 2 - 20} ${MARKED[0]} ${MARKED[1]}"/>`).join("")}</g>
    </svg>
    ${Object.keys(STED).map(b => `<button type="button" class="kartnaal${plan.includes(b) ? " paa-marked" : ""}" style="${pst(STED[b])}" data-bonde="${b}" aria-label="${esc(bonder[b].navn)}, ${esc(bonder[b].sted)}">${ansikt(b)}</button>`).join("")}
    <button type="button" class="markednaal" style="${pst(MARKED)}" aria-label="${esc(marked.navn)}, lørdag 15. mai. Vis kortet" aria-expanded="false" aria-controls="kartkort">${stempel("VÅRMARKED · BRYNE TORG ·", "15/5", "naalstempel")}</button>`;
  const kortet = $("#kartkort");
  const visKort = html => { kortet.innerHTML = `<button type="button" class="kv-lukk kartlukk" aria-label="Lukk"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg></button>${html}`; kortet.hidden = false; };
  kart.addEventListener("click", e => {
    const m = e.target.closest(".markednaal"), b = e.target.closest(".kartnaal");
    if (m) {
      visKort(`${markedskort({})}<p class="kartkorttekst">${plan.length} bønder kommer fra hele Jæren og Dalane. Sammen har de ${tall(plan.reduce((a, x) => a + bonder[x].ig, 0))} følgere.</p>`);
      m.setAttribute("aria-expanded", "true"); $(".kartlukk").focus(); return;
    }
    if (b) {
      const x = bonder[b.dataset.bonde], p = standFor(b.dataset.bonde);
      visKort(`<div class="kartbonde">${ansikt(b.dataset.bonde)}<div><b>${esc(x.navn)}</b><span>${esc(x.hvem)}, ${esc(x.sted)}</span></div></div><p class="kartkorttekst">${p ? `Står på plass ${p} på Bryne torg lørdag 15. mai.` : "Er ikke med på noe marked ennå."}</p>${p ? `<a class="pil" href="index.html#stand-${b.dataset.bonde}">Se hva ${esc(x.hvem)} tar med</a>` : ""}`);
      $(".kartlukk").focus();
    }
  });
  kortet.addEventListener("click", e => { if (e.target.closest(".kartlukk")) { kortet.hidden = true; $(".markednaal").setAttribute("aria-expanded", "false"); $(".markednaal").focus(); } });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !kortet.hidden) { kortet.hidden = true; $(".markednaal").focus(); } });
  $(".kartvalg").addEventListener("click", e => {
    const k = e.target.closest("button"); if (!k) return;
    $$(".kartvalg button").forEach(x => x.setAttribute("aria-pressed", String(x === k)));
    kart.dataset.vis = k.dataset.vis;
  });

  document.addEventListener("click", e => {
    if (e.target.closest("#sv-kommer")) {
      t.kommer = t.kommer ? null : { epost: "deg@eksempel.no", runde: true }; lagre(); tegnSide(); $("#sv-kommer").focus();
      beskjed(t.kommer ? "Du står på listen. Påminnelse kvelden før." : "Du står ikke lenger på listen.");
    }
    if (e.target.closest("[data-ikke-tegnet]")) beskjed("Bare markedet på Bryne er tegnet.");
  });
  tegnSide();
}

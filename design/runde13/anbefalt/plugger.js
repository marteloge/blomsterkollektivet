// PLUGGENE på siden «Alle dropp», fra dagens forside (blaatrykk/index.html), flyttet hit urørt. Stilen står i blaatrykk.css.
// Tre plugger på rad. Hver starter som blå strektegning og blir til foto nedenfra og opp mens man ruller.
// Så tegnes røttene, spaden graver og pluggen senkes i gropen, og tre blomster åpner seg etter tur.
// På store skjermer står raden fast mens man ruller. Forløpet spilles én gang. Etterpå er seksjonen én skjerm høy og festes ikke mer.
// Med «mindre bevegelse» gjøres ingenting: da vises sluttbildet, fotoet med ferdig tegning rundt.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const rot = document.documentElement;
  const klem = v => Math.max(0, Math.min(1, v));
  const mykt = v => { v = klem(v); return v * v * (3 - 2 * v); };
  const plugg = document.getElementById("plugg"), scene = plugg.querySelector(".scene"), pluggkort = [...document.querySelectorAll("#pluggrad li")];
  const festes = matchMedia("(min-width: 901px) and (min-height: 680px)"); // samme grense som i blaatrykk.css: her står raden fast
  const rotter = [...pluggkort[0].querySelectorAll(".dekor path")], jord = document.getElementById("jord"), spade = document.getElementById("spade");
  const knopper = [...pluggkort[2].querySelectorAll(".blom")];
  const ROTSTART = [.35, .51, .48, .38, .57, .49, .58, .75, .65, .83]; // når hver rotstrek begynner å tegnes
  // maal er hvor langt man har rullet gjennom den festede seksjonen (0–1). vist følger etter med litt treghet, så det glir også med musehjul.
  let maal = 0, vist = null, glir = false, spilt = false, venter = false;
  const ferdig = pluggkort.map(() => false);
  rot.classList.add("fester"); // slår på strektegningene og festingen i blaatrykk.css
  rot.style.overflowAnchor = "none"; // til pluggene er spilt: da krymper seksjonen, og rullingen flyttes for hånd
  const tegnPlugger = () => {
    if (spilt) return;
    const vh = innerHeight, festet = festes.matches;
    pluggkort.forEach((k, i) => {
      const topp = k.getBoundingClientRect().top;
      // t er kortets egen tidslinje, 0–1. Festet: de tre starter på 0, 29 og 58 % av rullingen. Ellers: etter hvor kortet står i vinduet.
      let t = festet ? (vist - .29 * i) / .37 : (vh * .55 - topp) / (vh * .5);
      if (t >= 1) ferdig[i] = true;
      if (ferdig[i]) t = 1;
      const fram = mykt(t / .67);
      k.style.setProperty("--kom", ferdig[i] ? "1" : mykt((vh - topp) / (vh * .43) - .09 * i).toFixed(3));
      k.style.setProperty("--strek", `${(106 - 112 * fram).toFixed(2)}%`);
      k.style.setProperty("--foto", `${((106 - 112 * fram - 2.72727) * 1.1).toFixed(2)}%`);
      if (i === 0) {
        rotter.forEach((p, j) => { const u = mykt((t - ROTSTART[j]) / .17); p.style.strokeDashoffset = 1 - u; p.style.opacity = klem(12 * u); });
      } else if (i === 1) {
        const grav = mykt((t - .28) / .48), sett = mykt((t - .5) / .43);
        jord.style.clipPath = `inset(0 0 0 ${(100 - 100 * grav).toFixed(2)}%)`;
        spade.style.opacity = klem(grav * 3);
        spade.style.transform = `translate(${14 * (1 - grav)}px, ${-42 * (1 - grav)}px) rotate(${16 * (1 - grav) - 8 * Math.sin(Math.PI * grav)}deg)`;
        k.style.setProperty("--senk", `${(-26 * (1 - sett) * mykt(t / .26)).toFixed(2)}px`);
      } else {
        const enhet = k.firstElementChild.offsetWidth / 440; // tegningen er laget i en rute på 440
        knopper.forEach((b, j) => {
          const u = klem((t - .36 - .14 * j) / .32);
          b.style.opacity = klem(u * 4);
          b.style.translate = `0 ${((1 - u) * 75 * enhet).toFixed(1)}px`;
          b.style.scale = 1 + 2.38 * (u - 1) ** 3 + 1.38 * (u - 1) ** 2; // spretter litt over full størrelse før den faller til ro
          b.style.setProperty("--vri", `${(j === 1 ? 1 : -1) * 32 * (1 - u)}deg`);
        });
      }
    });
    if (ferdig.every(Boolean)) {
      // Alle tre er spilt. Seksjonen blir én skjerm høy og festes ikke mer, så man slipper å rulle gjennom den igjen.
      // Rullingen flyttes like langt som raden flytter seg, så ingenting hopper på skjermen.
      spilt = true;
      const for_ = scene.getBoundingClientRect().top;
      plugg.classList.add("spilt");
      const flyttet = scene.getBoundingClientRect().top - for_;
      if (flyttet) scrollBy({ top: flyttet, behavior: "instant" });
      requestAnimationFrame(() => requestAnimationFrame(() => { rot.style.overflowAnchor = ""; }));
    }
  };
  const gli = () => {
    vist += (maal - vist) * .16;
    if (Math.abs(maal - vist) < .0005) vist = maal;
    tegnPlugger();
    if (vist !== maal && !spilt) requestAnimationFrame(gli); else glir = false;
  };
  const folgRulling = () => {
    venter = false;
    if (spilt) return;
    const r = plugg.getBoundingClientRect();
    maal = klem(-r.top / Math.max(1, r.height - scene.offsetHeight));
    if (vist === null || !festes.matches) vist = maal;
    tegnPlugger();
    if (!glir && vist !== maal) { glir = true; requestAnimationFrame(gli); }
  };
  addEventListener("scroll", () => { if (!venter) { venter = true; requestAnimationFrame(folgRulling); } }, { passive: true });
  addEventListener("resize", folgRulling);
  folgRulling();
  // Lenker til noe nedenfor pluggene (og sider som lastes med en slik adresse, som «Se første dropp» på forsiden):
  // forløpet regnes som spilt før nettleseren ruller. Ellers ruller den gjennom den festede strekningen, og rullingen blir avbrutt når seksjonen krymper.
  const nedenfor = id => { const e = id && document.getElementById(id); return !!e && !plugg.contains(e) && !!(plugg.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING); };
  const fullfor = () => { if (!spilt) { ferdig.fill(true); tegnPlugger(); } };
  document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (a && nedenfor(a.getAttribute("href").slice(1))) fullfor(); }, true);
  if (nedenfor(location.hash.slice(1))) fullfor();
}

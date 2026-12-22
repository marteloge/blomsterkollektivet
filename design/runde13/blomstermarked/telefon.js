// Blomstermarked, flate 2: telefonen på markedet (pa-markedet.html). Fire skjermer i appen: skann, standen, min runde og kjøp,
// og to lag over dem: betalingen (et ark som ligner Vipps) og «Betalt». Kurven er per stand, og det betales per stand.
// Leser runden og det som er holdt av fra markedets side, og «Utsolgt» fra bondens side. Kjøpene havner i bondens salg (bonde.html).
{
  const { $, $$, t, lagre, bonder, varerFor, vare, iPlan, standFor, kr, pris, esc, bilde, ansikt, qr, torgplan, beskjed, fly, rolig, H } = MK;
  MK.felles({ side: "telefon" });
  const app = $("#app"), plan = iPlan();
  // Klokka i skissen går fra 10.41 på markedsdagen, så tidene ser ut som på torget. Den går i takt med den ekte klokka.
  const lastet = Date.now(), start = new Date(2027, 4, 15, 10, 41, 7).getTime();
  const naatid = () => start + (Date.now() - lastet);
  const tid = ms => new Date(ms).toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });
  const utsolgt = id => t.bonde.utsolgt.includes(id);
  let naa = "skann", standNaa = null;

  // Stoppene i runden, i plassrekkefølge. Uten runde er alle standene stopp.
  const stoppene = () => {
    const s = plan.filter(({ bonde }) => t.rundeBonder.includes(bonde) || varerFor(bonde).some(v => t.runde.includes(v.id) || t.holdt[v.id]));
    return s.length ? s : plan;
  };
  const harRunde = () => plan.some(({ bonde }) => t.rundeBonder.includes(bonde) || varerFor(bonde).some(v => t.runde.includes(v.id) || t.holdt[v.id]));
  // Neste stand i runden man ikke har vært innom. Den står i søkeren.
  const nesteStopp = () => (stoppene().find(s => !t.innom.includes(s.plass)) || stoppene()[0]).plass;
  const betaltHos = p => t.betalt.filter(b => b.plass === p);

  // SKANN: søkeren med plakaten til neste stand, og alle standene under.
  const tegnSkann = () => {
    const p = nesteStopp(), b = t.plan[p];
    $('[data-skjerm="skann"]').innerHTML = `
      <h2 id="s-skann" class="skjult">Skann</h2>
      <div class="kamera">
        <img class="kamerabilde" src="../assets/gard/marked.jpg" alt="">
        <div class="sikte" id="sikte">
          <div class="qrlapp">${qr("s" + p, { blomst: varerFor(b).find(v => v.hode)?.hode, tittel: `QR-koden på plass ${p}` })}<span>Plass ${p} · ${esc(bonder[b].navn)}</span></div>
          <i class="hjorne h1"></i><i class="hjorne h2"></i><i class="hjorne h3"></i><i class="hjorne h4"></i><i class="skannlinje"></i>
        </div>
        <p class="kameratekst">Hold kameraet mot QR-koden på standen</p>
      </div>
      <button type="button" class="knapp appknapp" data-skann="${p}">Skann plass ${p}</button>
      <h3 class="appunder">Eller velg standen</h3>
      <ul class="standvalg">${plan.map(({ plass, bonde }) => {
        const iR = harRunde() && stoppene().some(s => s.plass === plass), bet = betaltHos(plass).length;
        return `<li><button type="button" data-apne="${plass}"><span class="plassnr">${plass}</span><span class="standvalgnavn"><b>${esc(bonder[bonde].navn)}</b>${esc(bonder[bonde].hvem)}</span>${bet ? "<em>Betalt</em>" : iR ? "<em class=\"runde-em\">I runden</em>" : ""}</button></li>`;
      }).join("")}</ul>
      <p class="appliten">Kameraet i telefonen holder. QR-koden åpner denne siden.</p>`;
  };

  // STANDEN: det som ligger på bordet, med antall. Det som er holdt av, ligger i kurven fra start.
  const tegnStand = p => {
    standNaa = p;
    const b = t.plan[p], x = bonder[b], vs = varerFor(b);
    if (!t.kurv[p]) {
      t.kurv[p] = {};
      vs.forEach(v => { if (t.holdt[v.id] && !betaltHos(p).length) t.kurv[p][v.id] = t.holdt[v.id]; });
      lagre();
    }
    const k = t.kurv[p], antall = Object.values(k).reduce((a, n) => a + n, 0), sum = Object.entries(k).reduce((a, [id, n]) => a + vare(id).pris * n, 0);
    const fraRunden = vs.filter(v => t.runde.includes(v.id) && !k[v.id] && !utsolgt(v.id));
    const bet = betaltHos(p);
    $('[data-skjerm="stand"]').innerHTML = `
      <button type="button" class="tilbakeknapp" data-fane="skann">Alle stander</button>
      <div class="standid">${ansikt(b)}<div><p>Plass ${p}</p><h2 id="s-stand">${esc(x.navn)}</h2></div></div>
      ${bet.length ? `<button type="button" class="tidligere" data-vis-betalt="${bet.at(-1).kode}"><b>Betalt ${kr(bet.at(-1).sum)} kl. ${tid(bet.at(-1).tid)}</b>Vis kvitteringen</button>` : ""}
      ${fraRunden.length ? `<div class="fraruna"><p><b>Fra runden din</b></p><ul class="rundevarer">${fraRunden.map(v => `<li><span class="rundevare">${bilde(v)}${esc(v.navn)}</span></li>`).join("")}</ul><button type="button" class="lenkeknapp" data-legg-runde="${p}">Legg i kurven</button></div>` : ""}
      <h3 class="appunder">På bordet nå</h3>
      <ul class="bordrader">${vs.map(v => {
        const n = k[v.id] || 0, ut = utsolgt(v.id);
        return `<li class="bordrad${ut ? " utsolgt" : ""}${n ? " valgt" : ""}">
          <span class="varebilde">${bilde(v)}</span>
          <span class="varenavn"><b>${esc(v.navn)}</b>${pris(v)}${t.holdt[v.id] ? ` · <em>${t.holdt[v.id]} holdt av til deg</em>` : ""}</span>
          ${ut ? `<span class="utsolgtmerke">Utsolgt</span>` : `<span class="mengde"><button type="button" data-endre="-1" data-id="${v.id}" aria-label="Én færre ${esc(v.navn)}"${n ? "" : " disabled"}>−</button><output aria-live="polite" aria-label="${esc(v.navn)} i kurven">${n}</output><button type="button" data-endre="1" data-id="${v.id}" aria-label="Én til ${esc(v.navn)}">+</button></span>`}
        </li>`;
      }).join("")}</ul>
      <div class="kurvlinje" id="kurvlinje">
        <span class="kurvsum"><b>${antall ? `${antall} i kurven` : "Kurven er tom"}</b>${antall ? kr(sum) : "Trykk + ved det du tar"}</span>
        <button type="button" class="knapp" data-betal="${p}"${antall ? "" : " disabled"}>${antall ? `Betal ${kr(sum)}` : "Betal"}</button>
      </div>`;
  };

  // MIN RUNDE: en liste man krysser av. Groper øverst som fylles, og torgplanen med veien.
  const tegnRunde = () => {
    const s = stoppene(), inne = s.filter(x => t.innom.includes(x.plass)).length;
    const brukt = t.betalt.reduce((a, b) => a + b.sum, 0);
    $('[data-skjerm="runde"]').innerHTML = `
      <h2 id="s-runde" class="apptittel">Min runde</h2>
      <p class="appliten">${harRunde() ? `${inne} av ${s.length} stopp` : "Du har ikke planlagt noen runde. Her er alle standene."}</p>
      <ul class="stopper telefonstopper" style="grid-template-columns:repeat(${s.length},minmax(0,1fr))" aria-hidden="true">${s.map(x => `<li class="stopp${t.innom.includes(x.plass) ? " stopp-innom" : ""}">${t.innom.includes(x.plass) ? "✓" : x.plass}</li>`).join("")}</ul>
      <ol class="rundeposter">${s.map(({ plass, bonde }) => {
        const mine = varerFor(bonde).filter(v => t.runde.includes(v.id) || t.holdt[v.id]), bet = betaltHos(plass), inn = t.innom.includes(plass);
        return `<li class="rundepost${inn ? " ferdig" : ""}">
          <label class="avkryss"><input type="checkbox" data-innom-p="${plass}"${inn ? " checked" : ""}><span><b>Plass ${plass} · ${esc(bonder[bonde].navn)}</b></span></label>
          ${mine.length ? `<ul class="rundevarer">${mine.map(v => `<li><span class="rundevare${t.holdt[v.id] ? " holdt" : ""}">${bilde(v)}${esc(v.navn)}${t.holdt[v.id] ? ` <em>${t.holdt[v.id]} holdt av</em>` : ""}</span></li>`).join("")}</ul>` : ""}
          ${bet.length ? bet.map(b => `<button type="button" class="betaltlinje" data-vis-betalt="${b.kode}">Betalt ${kr(b.sum)} kl. ${tid(b.tid)}</button>`).join("") : `<button type="button" class="lenkeknapp" data-apne="${plass}">Gå til standen</button>`}
        </li>`;
      }).join("")}</ol>
      ${torgplan({ runde: s.map(x => x.plass), innom: t.innom, tittel: "Torgplanen med runden din" })}
      <p class="brukt"><span>Betalt i dag</span><b>${kr(brukt)}</b></p>`;
  };

  // KJØP: alle betalingene, og kurver som ikke er betalt.
  const tegnKjop = () => {
    const apne = Object.entries(t.kurv).filter(([, k]) => Object.values(k).some(n => n > 0));
    $('[data-skjerm="kjop"]').innerHTML = `
      <h2 id="s-kjop" class="apptittel">Kjøp</h2>
      ${apne.map(([p, k]) => `<button type="button" class="apenkurv" data-apne="${p}"><b>Kurv hos ${esc(bonder[t.plan[p]].navn)}</b>${Object.values(k).reduce((a, n) => a + n, 0)} ting, ikke betalt</button>`).join("")}
      ${t.betalt.length ? `<ul class="kjopliste">${[...t.betalt].reverse().map(b => `<li><button type="button" data-vis-betalt="${b.kode}"><span class="plassnr">${b.plass}</span><span><b>${esc(bonder[b.bonde].navn)}</b>kl. ${tid(b.tid)} · ${b.kode}</span><strong>${kr(b.sum)}</strong></button></li>`).join("")}</ul>
        <p class="brukt"><span>Til sammen</span><b>${kr(t.betalt.reduce((a, b) => a + b.sum, 0))}</b></p>`
        : `<p class="appliten">Ingen kjøp ennå. Hver stand betales for seg, og alle kjøpene havner her.</p>`}`;
  };

  const tegnFaner = () => {
    $$(".appfaner button").forEach(b => b.toggleAttribute("aria-current", b.dataset.fane === naa || (naa === "stand" && b.dataset.fane === "skann")));
    const n = t.betalt.length;
    $("#kjopantall").hidden = !n; $("#kjopantall").textContent = n;
  };
  const vis = (skjerm, p) => {
    naa = skjerm;
    if (skjerm === "skann") tegnSkann();
    if (skjerm === "stand") tegnStand(p ?? standNaa ?? nesteStopp());
    if (skjerm === "runde") tegnRunde();
    if (skjerm === "kjop") tegnKjop();
    $$(".skjerm").forEach(s => { s.hidden = s.dataset.skjerm !== skjerm; });
    $("#skjermer").scrollTop = 0;
    tegnFaner();
  };

  // BETALINGEN: et ark over standen. Uten dekning går den ikke, og kurven blir liggende.
  const ark = $("#betalark");
  let forsok = 0;
  const lukkArk = () => { ark.hidden = true; ark.innerHTML = ""; $(`[data-betal]`)?.focus(); };
  const sumFor = p => Object.entries(t.kurv[p] || {}).reduce((a, [id, n]) => a + vare(id).pris * n, 0);
  const apneArk = p => {
    const sum = sumFor(p); if (!sum) return;
    forsok = 0;
    ark.hidden = false;
    ark.innerHTML = `<div class="arkslor" data-avbryt></div>
      <div class="ark" role="dialog" aria-modal="true" aria-labelledby="ark-tittel">
        <p class="vippsmerke"><span>Vipps</span> eller kort</p>
        <h2 id="ark-tittel">Betal ${kr(sum)}</h2>
        <dl class="arkfakta"><div><dt>Til</dt><dd>${esc(bonder[t.plan[p]].navn)}</dd></div><div><dt>Melding</dt><dd>Vårmarked, plass ${p}</dd></div><div><dt>Fra</dt><dd>Vipps, 912 34 567</dd></div></dl>
        <div class="arkknapper"><button type="button" class="knapp arkbetal" data-bekreft="${p}">Betal</button><button type="button" class="lenkeknapp" data-avbryt>Avbryt</button></div>
      </div>`;
    $("[data-bekreft]", ark).focus();
  };
  const venter = p => {
    $(".ark", ark).innerHTML = `<div class="venter"><span class="snurr" aria-hidden="true"></span><h2 id="ark-tittel">Venter på svar</h2><p>Bekreft i Vipps.</p></div>`;
    setTimeout(() => {
      forsok++;
      if (!t.dekning && forsok < 2) {
        $(".ark", ark).innerHTML = `<div class="ingendekning"><svg class="ikon"><use href="#i-signal"/></svg><h2 id="ark-tittel">Ingen dekning</h2><p>Betalingen er ikke sendt, og ingenting er trukket. Kurven er lagret.</p><div class="arkknapper"><button type="button" class="knapp" data-prov="${p}">Prøv igjen</button><button type="button" class="lenkeknapp" data-avbryt>Senere</button></div><p class="appliten">Står det stille? Gå et par meter ut fra mengden, eller betal bonden med kort eller kontant.</p></div>`;
        $("[data-prov]", ark).focus();
        return;
      }
      if (!t.dekning) { t.dekning = true; lagre(); tegnDekning(); beskjed("Dekningen er tilbake."); }
      fullfor(p);
    }, rolig ? 500 : 1300);
  };
  const fullfor = p => {
    const k = t.kurv[p], b = t.plan[p];
    const linjer = Object.entries(k).filter(([, n]) => n > 0).map(([id, n]) => [id, n, vare(id).pris]);
    const betaling = { plass: p, bonde: b, linjer, sum: sumFor(p), tid: naatid(), kode: `${p}-${String(47 + t.betalt.length).padStart(3, "0")}` };
    t.betalt.push(betaling);
    linjer.forEach(([id]) => { delete t.holdt[id]; });
    delete t.kurv[p];
    if (!t.innom.includes(p)) t.innom.push(p);
    lagre();
    ark.hidden = true; ark.innerHTML = "";
    visBetalt(betaling);
  };

  // «BETALT»: stort og tydelig, i trykkfargen over hele skjermen. Klokka går og blomsten snurrer, så det ikke kan være et skjermbilde.
  let klokke;
  const flate = $("#betaltflate");
  const visBetalt = b => {
    const nu = () => new Date(naatid()).toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    flate.hidden = false;
    flate.innerHTML = `
      <p class="visbonden">Vis skjermen til bonden</p>
      <div class="betaltblomst" aria-hidden="true"><i class="m-skabiosa"></i></div>
      <h2 class="betaltord">Betalt</h2>
      <p class="betaltsum">${kr(b.sum)}</p>
      <p class="betalttil">til ${esc(bonder[b.bonde].navn)}, plass ${b.plass}</p>
      <p class="betaltklokke" aria-label="Klokka nå"><span id="levende">${nu()}</span></p>
      <ul class="betaltlinjer">${b.linjer.map(([id, n, p]) => `<li><span>${n} × ${esc(vare(id).navn)}</span><span>${kr(n * p)}</span></li>`).join("")}</ul>
      <p class="betaltkode">Kjøp ${b.kode} · betalt kl. ${tid(b.tid)}</p>
      <button type="button" class="knapp lysknapp" data-ferdig>Ferdig</button>`;
    clearInterval(klokke);
    klokke = setInterval(() => { const l = $("#levende"); if (l) l.textContent = nu(); }, 1000);
    flate.focus();
  };
  const lukkBetalt = () => { flate.hidden = true; clearInterval(klokke); vis("runde"); $(".appfaner [aria-current]")?.focus(); };

  // KLIKK i appen og i stegene til venstre.
  const fyllKurv = p => {
    const vs = varerFor(t.plan[p]).filter(v => !utsolgt(v.id));
    if (!Object.values(t.kurv[p] || {}).some(n => n)) { t.kurv[p] = t.kurv[p] || {}; vs.slice(0, 2).forEach((v, i) => { t.kurv[p][v.id] = i ? 1 : 2; }); lagre(); }
  };
  const tilApp = () => { if (matchMedia("(max-width: 700px)").matches) $("#appen").scrollIntoView({ behavior: rolig ? "auto" : "smooth" }); };
  document.addEventListener("click", e => {
    const el = e.target.closest("button, [data-avbryt]");
    if (!el) return;
    const d = el.dataset;
    if (d.fane) return vis(d.fane);
    if (d.apne) return vis("stand", Number(d.apne));
    if (d.skann) {
      const sikte = $("#sikte"); sikte.classList.add("funnet");
      setTimeout(() => vis("stand", Number(d.skann)), rolig ? 0 : 550);
      return;
    }
    if (d.endre) {
      const p = standNaa, id = d.id, k = t.kurv[p];
      k[id] = Math.max(0, (k[id] || 0) + Number(d.endre));
      if (!k[id]) delete k[id];
      lagre(); tegnStand(p);
      if (Number(d.endre) > 0) fly($(`[data-id="${id}"][data-endre="1"]`)?.closest("li").querySelector(".varebilde > *"), $("#kurvlinje .kurvsum"));
      $(`[data-id="${id}"][data-endre="${d.endre}"]`)?.focus();
      return;
    }
    if (d.leggRunde) {
      const p = Number(d.leggRunde);
      varerFor(t.plan[p]).filter(v => t.runde.includes(v.id) && !utsolgt(v.id)).forEach(v => { t.kurv[p][v.id] = (t.kurv[p][v.id] || 0) + 1; });
      lagre(); tegnStand(p); $("[data-betal]")?.focus();
      return;
    }
    if (d.betal) return apneArk(Number(d.betal));
    if (d.bekreft) return venter(Number(d.bekreft));
    if (d.prov) return venter(Number(d.prov));
    if ("avbryt" in d) return lukkArk();
    if (d.visBetalt) { const b = t.betalt.find(x => x.kode === d.visBetalt); if (b) visBetalt(b); return; }
    if ("ferdig" in d) return lukkBetalt();
    if (d.til) {
      tilApp();
      flate.hidden = true; ark.hidden = true;
      if (d.til === "skann" || d.til === "runde") return vis(d.til);
      const p = standNaa ?? nesteStopp();
      if (d.til === "stand") { if ("fyll" in d) fyllKurv(p); return vis("stand", p); }
      if (d.til === "betal") { fyllKurv(p); vis("stand", p); return apneArk(p); }
      if (d.til === "betalt") {
        if (t.betalt.length) return visBetalt(t.betalt.at(-1));
        fyllKurv(p); vis("stand", p); const dek = t.dekning; t.dekning = true; fullfor(p); t.dekning = dek; lagre(); return;
      }
    }
  });
  document.addEventListener("change", e => {
    const p = e.target.dataset?.innomP;
    if (p) { const n = Number(p); t.innom = e.target.checked ? [...new Set([...t.innom, n])] : t.innom.filter(x => x !== n); lagre(); tegnRunde(); $(`[data-innom-p="${n}"]`)?.focus(); }
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!ark.hidden) lukkArk(); else if (!flate.hidden) lukkBetalt();
  });

  // DEKNING: bryteren til venstre slår av nettet i skissen.
  const bryter = $("#dekningsbryter");
  const tegnDekning = () => {
    bryter.checked = !t.dekning;
    app.classList.toggle("utennett", !t.dekning);
    $("#dekning-tekst").textContent = t.dekning ? "4G" : "Ingen";
    $("#lagret").lastChild.textContent = t.dekning ? "Lagret på telefonen" : "Uten nett. Alt virker, betalingen venter";
  };
  bryter.addEventListener("change", () => { t.dekning = !bryter.checked; lagre(); tegnDekning(); beskjed(t.dekning ? "Dekningen er tilbake." : "Ingen dekning. Prøv å betale."); });

  const tikk = () => { $("#klokke-topp").textContent = tid(naatid()); };
  tikk(); setInterval(tikk, 15000);
  tegnDekning();
  vis(harRunde() ? "runde" : "skann");
}

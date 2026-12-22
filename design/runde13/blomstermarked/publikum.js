// Blomstermarked, flate 1: markedets side for publikum (index.html). Bygger plakaten, flisene med bøndene og «Min runde» fra dataene i marked.js.
// Runden er det man har merket: varer (plusset), bønder (Skal innom) og det man har holdt av. Den sorteres etter plassen på torget.
{
  const { $, $$, t, lagre, bonder, varerFor, vare, typer, flertall, iPlan, standFor, kr, tall, pris, esc, bilde, ansikt, stempel, torgplan, beskjed, fly, epostOk, marked, rolig } = MK;
  MK.felles({ side: "publikum", fase: true });
  const etter = document.documentElement.dataset.fase === "etter";

  const plan = iPlan();
  const ledige = Object.keys(t.plan).map(Number).filter(p => !t.plan[p]);
  $("#antall-bonder").textContent = plan.length;
  const KOMMER = marked.kommer;

  // PLAKATEN: to eller tre ting fra hver bonde, med navnet og plassen i en lapp. Et trykk legger varen i runden.
  // Én fra hver bonde etter tur, så naboene er fra forskjellige bønder.
  const lister = plan.map(({ bonde }) => varerFor(bonde)), plakatvarer = [];
  for (let i = 0; plakatvarer.length < 16 && i < 6; i++) lister.forEach(l => { if (l[i] && plakatvarer.length < 16) plakatvarer.push(l[i]); });
  // Hodene står som en bukett: de største i midten, de minste ytterst. [x, y, størrelse] i prosent av flaten. De minste tegnes først.
  const BUKETT = [[64, 7, 20], [34, 93, 21], [66, 93, 21], [15, 19, 23], [85, 17, 22], [14, 83, 24], [86, 83, 24], [9, 51, 23], [91, 50, 23], [50, 22, 30], [73, 34, 32], [27, 36, 32], [50, 77, 31], [72, 64, 33], [28, 66, 33], [50, 49, 40]];
  $("#plakatklynge").innerHTML = plakatvarer.map((v, i) => [v, BUKETT[BUKETT.length - 1 - i]]).reverse().map(([v, [x, y, s]]) =>
    `<li style="--x:${x}%;--y0:${y}%;--str:${s}%"><button type="button" data-vare="${v.id}" aria-pressed="false" aria-label="${esc(v.navn)} fra ${esc(bonder[v.bonde].navn)}, plass ${standFor(v.bonde)}. Legg i runden">${bilde(v)}<span class="hodelapp" aria-hidden="true"><b>${esc(v.navn)}</b>Plass ${standFor(v.bonde)}, ${esc(bonder[v.bonde].navn)}</span></button></li>`).join("");
  $("#plakat").insertAdjacentHTML("beforeend", stempel(`${etter ? "TAKK FOR I DAG" : "LØRDAG 15. MAI"} · BRYNE TORG ·`, etter ? "Takk" : "15/5", "plakatstempel"));

  // FLISENE: én per bonde, i plassrekkefølge, og en for de ledige plassene.
  const varerad = v => `<li class="varerad" data-vare="${v.id}" data-type="${v.type}">
      <span class="varebilde">${bilde(v)}</span>
      <span class="varenavn"><b>${esc(v.navn)}</b>${typer[v.type]} · ca. ${v.ca} stk</span>
      <span class="varepris">${pris(v)}</span>
      <button type="button" class="rundeknapp" data-vare="${v.id}" aria-pressed="false" aria-label="Legg ${esc(v.navn)} i runden" data-bare="for"><svg class="pluss" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><svg class="hake" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
      ${v.hold ? `<div class="holdrad" data-hold="${v.id}" data-bare="for"></div>` : ""}
    </li>`;
  const kort = ({ plass, bonde }) => {
    const b = bonder[bonde], vs = varerFor(bonde);
    return `<li class="standkort bolgeflis" id="stand-${bonde}" data-bonde="${bonde}">
      ${stempel(`PLASS ${plass} · ${b.navn.toUpperCase()} ·`, String(plass), "standstempel")}
      <div class="standhode">${ansikt(bonde)}<div>${bonde === marked.arrangor ? '<span class="arrangormerke">Arrangør</span>' : ""}<h3>${esc(b.navn)}</h3><p>${esc(b.hvem)}, ${esc(b.sted)}</p></div></div>
      <p class="standom">${esc(b.om)}</p>
      <p class="bordtittel">${etter ? "Dette hadde jeg med" : "Dette tar jeg med"}<span>${vs.length} varer</span></p>
      <div class="bordflate"><ul class="klynge" style="--per:${Math.max(4, vs.length)}">${vs.map(v => `<li><button type="button" data-vare="${v.id}" aria-pressed="false" aria-label="${esc(v.navn)}. Legg i runden">${bilde(v)}<span class="hodelapp" aria-hidden="true"><b>${esc(v.navn)}</b>${pris(v)}</span></button></li>`).join("")}</ul></div>
      <ul class="vareliste">${vs.map(varerad).join("")}</ul>
      ${vs.length > 3 ? `<button type="button" class="lenkeknapp visalle" aria-expanded="false">Vis alle ${vs.length} varer</button>` : ""}
      <div class="standfot">
        <button type="button" class="innomknapp" data-innom="${bonde}" aria-pressed="false" data-bare="for"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.4 7-11.8A7 7 0 0 0 5 9.2C5 14.6 12 21 12 21Z"/></svg>Skal innom</button>
        <button type="button" class="innomknapp" data-folg="${bonde}" aria-pressed="false" data-bare="etter">Følg ${esc(b.hvem)}</button>
        <span class="folgerlinje">${tall(b.ig)} følger på Instagram</span>
      </div>
    </li>`;
  };
  const ledigkort = ledige.length ? `<li class="standkort bolgeflis ledigflis" data-bare="for"><i class="m-anemone" aria-hidden="true"></i><div><h3>${ledige.length === 1 ? `Plass ${ledige[0]} er ledig` : `Plass ${ledige.join(" og ")} er ledige`}</h3><p>Er du blomsterbonde? Søk om plass, så svarer arrangøren.</p><a class="knapp lett liten-k" href="bonde.html">Søk om plass</a></div></li>` : "";
  $("#standliste").innerHTML = plan.map(kort).join("") + ledigkort;

  // FILTERET: hva slags varer. Det skjuler varene og flisene som ikke har noe av typen.
  const finnes = [...new Set(plan.flatMap(({ bonde }) => varerFor(bonde).map(v => v.type)))];
  const antall = ty => plan.reduce((n, { bonde }) => n + varerFor(bonde).filter(v => v.type === ty).length, 0);
  $("#typefilter").innerHTML = `<button type="button" aria-pressed="true" data-type="">Alt</button>` + Object.keys(typer).filter(ty => finnes.includes(ty)).map(ty => `<button type="button" aria-pressed="false" data-type="${ty}">${flertall[ty]} <small>${antall(ty)}</small></button>`).join("");
  $("#typefilter").addEventListener("click", e => {
    const k = e.target.closest("button"); if (!k) return;
    $$("#typefilter button").forEach(b => b.setAttribute("aria-pressed", String(b === k)));
    const ty = k.dataset.type;
    $("#standliste").classList.toggle("filtrert", !!ty);
    $$(".varerad").forEach(r => r.classList.toggle("skjult-av-filter", !!ty && r.dataset.type !== ty));
    $$(".standkort[data-bonde]").forEach(s => s.classList.toggle("skjult-av-filter", !!ty && !$(`.varerad[data-type="${ty}"]`, s)));
  });

  // RUNDEN
  const stoppene = () => plan.filter(({ bonde }) => t.rundeBonder.includes(bonde) || varerFor(bonde).some(v => t.runde.includes(v.id) || t.holdt[v.id]));
  const tegnRunde = (ny = null) => {
    const stopp = stoppene(), nVarer = t.runde.length, holdt = Object.entries(t.holdt).filter(([, n]) => n > 0);
    const nHoldt = holdt.reduce((s, [, n]) => s + n, 0), sumHoldt = holdt.reduce((s, [id, n]) => s + vare(id).pris * n, 0);
    const hull = Object.keys(t.plan).map(Number).map(p => {
      const s = stopp.find(x => x.plass === p);
      if (!s) return `<li class="stopp">${t.plan[p] ? p : ""}</li>`;
      const forste = varerFor(s.bonde).find(v => t.runde.includes(v.id) || t.holdt[v.id]);
      const inni = forste ? bilde(forste) : `<img src="${bonder[s.bonde].bilde || bonder[s.bonde].hode}" alt="" style="border-radius:50%;object-fit:cover;scale:.86">`;
      return `<li class="stopp stopp-med${ny === p ? " ny" : ""}" data-stopp="${p}">${inni}<b>${p}</b></li>`;
    }).join("");
    const liste = stopp.map(({ plass, bonde }) => {
      const mine = varerFor(bonde).filter(v => t.runde.includes(v.id) || t.holdt[v.id]);
      const chips = mine.map(v => `<li><button type="button" class="rundevare${t.holdt[v.id] ? " holdt" : ""}" data-ut="${v.id}" aria-label="Ta ${esc(v.navn)} ut av runden">${bilde(v)}${esc(v.navn)}${t.holdt[v.id] ? ` <em>${t.holdt[v.id]} holdt av</em>` : ""} ×</button></li>`).join("");
      return `<li><span class="plassnr">${plass}</span><h3>${esc(bonders(bonde))} <span>· ${esc(bonder[bonde].hvem)}</span></h3><ul class="rundevarer">${chips || `<li><button type="button" class="rundevare" data-ut-bonde="${bonde}" aria-label="Ta ${esc(bonder[bonde].navn)} ut av runden">Bare innom ×</button></li>`}</ul></li>`;
    }).join("");
    const tom = !stopp.length;
    $("#rundeinnhold").innerHTML = `
      <p class="rundeoppsummert">${tom ? "Ingen stopp ennå." : `${stopp.length} ${stopp.length === 1 ? "stopp" : "stopp"}, ${nVarer} ${nVarer === 1 ? "ting" : "ting"} merket${nHoldt ? `, ${nHoldt} holdt av` : ""}.`}</p>
      <ul class="stopper" aria-label="Plassene på torget. Fylte er i runden din.">${hull}</ul>
      ${torgplan({ runde: stopp.map(s => s.plass), tittel: tom ? "Torgplan over Bryne torg med åtte plasser" : `Torgplan med runden din: plass ${stopp.map(s => s.plass).join(", ")}` })}
      ${tom ? `<p class="rundetom">Trykk på plusset ved det du vil ha, eller på «Skal innom» hos en bonde. Runden følger plassene på torget, fra inngangen og rundt.</p>`
        : `<ol class="rundeliste">${liste}</ol>${nHoldt ? `<p class="rundesum"><span>Holdt av, betales ved henting</span><b>${kr(sumHoldt)}</b></p>` : ""}`}
      <div class="rundevalg">
        ${t.kommer ? `<a class="knapp" href="pa-markedet.html">Åpne runden på telefonen</a>` : `<button type="button" class="knapp" id="send-runde"${tom ? " disabled" : ""}>Send runden til meg</button>`}
        ${tom ? "" : `<button type="button" class="lenkeknapp" id="tom-runde">Tøm runden</button>`}
      </div>
      ${t.kommer && !tom ? `<p class="liten">Runden kommer på e-post kvelden før, og står klar når du skanner den første QR-koden.</p>` : ""}`;
    // Plusset, hodene i klyngene og «Skal innom» viser det som er i runden.
    $$("[data-vare]").forEach(k => {
      const i = t.runde.includes(k.dataset.vare);
      if (k.matches("button")) k.setAttribute("aria-pressed", String(i));
      if (k.matches(".varerad")) k.classList.toggle("i-runden", i);
      if (k.matches(".klynge button")) k.parentElement.classList.toggle("i-runden", i);
    });
    $$("[data-innom]").forEach(k => k.setAttribute("aria-pressed", String(t.rundeBonder.includes(k.dataset.innom))));
    $$("[data-folg]").forEach(k => { const f = t.folger.includes(k.dataset.folg); k.setAttribute("aria-pressed", String(f)); k.textContent = f ? `Følger ${bonder[k.dataset.folg].hvem}` : `Følg ${bonder[k.dataset.folg].hvem}`; });
    $$("[data-hold]").forEach(tegnHold);
    const n = nVarer + t.rundeBonder.filter(b => !varerFor(b).some(v => t.runde.includes(v.id))).length;
    $("#rundepille-tall").textContent = n;
    oppdaterPille();
  };
  const bonders = b => bonder[b].navn;
  const tegnHold = rad => {
    const id = rad.dataset.hold, n = t.holdt[id] || 0, v = vare(id);
    rad.innerHTML = n ? `<span class="holdteller"><button type="button" data-holdmer="-1" aria-label="Én færre ${esc(v.navn)}">−</button><span aria-live="polite">${n} holdt av</span><button type="button" data-holdmer="1" aria-label="Én til ${esc(v.navn)}">+</button></span><small>Hentes før kl. 11, betal når du henter</small>`
      : `<button type="button" class="holdknapp" data-holdmer="1">Hold av til meg</button><small>Hentes før kl. 11</small>`;
  };

  const vekslVare = (id, kilde) => {
    const i = t.runde.indexOf(id);
    if (i >= 0) t.runde.splice(i, 1); else t.runde.push(id);
    lagre();
    const p = standFor(vare(id).bonde), ny = i < 0;
    tegnRunde(ny ? p : null);
    if (ny) {
      const mål = innsyn($("#runde")) ? $(`[data-stopp="${p}"]`) : $("#rundepille");
      fly($("img, i", kilde.closest("li")) || kilde, mål);
      beskjed(`${vare(id).navn} er i runden. Plass ${p}.`);
    }
  };
  document.addEventListener("click", e => {
    const v = e.target.closest("button[data-vare]");
    if (v) return vekslVare(v.dataset.vare, v);
    const inn = e.target.closest("[data-innom]");
    if (inn) {
      const b = inn.dataset.innom, i = t.rundeBonder.indexOf(b);
      if (i >= 0) t.rundeBonder.splice(i, 1); else t.rundeBonder.push(b);
      lagre(); tegnRunde(i < 0 ? standFor(b) : null);
      return;
    }
    const hm = e.target.closest("[data-holdmer]");
    if (hm) {
      const id = hm.closest("[data-hold]").dataset.hold, v = vare(id);
      const n = Math.max(0, Math.min(v.ca, (t.holdt[id] || 0) + Number(hm.dataset.holdmer)));
      if (n) t.holdt[id] = n; else delete t.holdt[id];
      if (n && !t.runde.includes(id)) t.runde.push(id);
      lagre(); tegnRunde();
      $(`[data-hold="${id}"] [data-holdmer="${hm.dataset.holdmer}"]`)?.focus() || $(`[data-hold="${id}"] button`)?.focus();
      return;
    }
    const ut = e.target.closest("[data-ut]");
    if (ut) { const id = ut.dataset.ut; t.runde = t.runde.filter(x => x !== id); delete t.holdt[id]; lagre(); tegnRunde(); return; }
    const utb = e.target.closest("[data-ut-bonde]");
    if (utb) { t.rundeBonder = t.rundeBonder.filter(x => x !== utb.dataset.utBonde); lagre(); tegnRunde(); return; }
    const va = e.target.closest(".visalle");
    if (va) { const k = va.closest(".standkort"), apen = k.classList.toggle("alle"); va.setAttribute("aria-expanded", String(apen)); va.textContent = apen ? "Vis færre" : `Vis alle ${$$(".varerad", k).length} varer`; return; }
    if (e.target.closest("#tom-runde")) { t.runde = []; t.rundeBonder = []; t.holdt = {}; lagre(); tegnRunde(); beskjed("Runden er tom."); return; }
    if (e.target.closest("#send-runde")) { apneKommer(); beskjed("Skriv e-posten din, så får du runden kvelden før."); return; }
    const f = e.target.closest("[data-folg]");
    if (f) { const b = f.dataset.folg, i = t.folger.indexOf(b); if (i >= 0) t.folger.splice(i, 1); else t.folger.push(b); lagre(); tegnRunde(); if (i < 0) beskjed(`Du følger ${bonder[b].navn}.`); }
  });

  // PILLEN på mobil vises når det er noe i runden og runden ikke er i bildet.
  let rundeSynlig = false;
  const innsyn = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.width > 0; };
  const oppdaterPille = () => $("#rundepille").classList.toggle("borte", rundeSynlig || Number($("#rundepille-tall").textContent) === 0);
  new IntersectionObserver(([x]) => { rundeSynlig = x.isIntersecting; oppdaterPille(); }).observe($("#runde"));

  // JEG KOMMER: e-post og om runden skal komme kvelden før. Så slås et stempel ned på plakaten.
  const skjema = $("#kommerskjema"), knapp = $("#kommerknapp"), ok = $("#kommerok"), feil = $("#kommer-feil"), felt = $("#kommer-epost");
  const ics = `data:text/calendar;charset=utf-8,${encodeURIComponent(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Blomsterkollektivet//Marked//NO", "BEGIN:VEVENT", "UID:bryne27@blomsterkollektivet.no", "DTSTAMP:20261222T120000Z", "DTSTART:20270515T080000Z", "DTEND:20270515T110000Z", "SUMMARY:Vårmarked på Bryne torg", "LOCATION:Bryne torg", "DESCRIPTION:Seks blomsterbønder. https://blomsterkollektivet.no/m/bryne27", "END:VEVENT", "END:VCALENDAR"].join("\r\n"))}`;
  $("#ics").href = ics; $("#ics-del").href = ics;
  const apneKommer = () => {
    if (t.kommer) { ok.scrollIntoView({ behavior: rolig ? "auto" : "smooth", block: "center" }); ok.focus({ preventScroll: true }); return; }
    skjema.hidden = false; skjema.classList.add("ny"); knapp.setAttribute("aria-expanded", "true");
    skjema.scrollIntoView({ behavior: rolig ? "auto" : "smooth", block: "center" });
    felt.focus({ preventScroll: true });
  };
  const avtrykk = slag => {
    $(".avtrykk")?.remove();
    if (!t.kommer) return;
    $("#plakat").insertAdjacentHTML("beforeend", `<p class="avtrykk${slag ? " slaas" : ""}" aria-hidden="true">Jeg kommer<small>15. MAI · BRYNE</small></p>`);
    if (slag) { $("#plakat").classList.remove("dunk"); void $("#plakat").offsetWidth; $("#plakat").classList.add("dunk"); }
  };
  const tegnKommer = slag => {
    const k = !!t.kommer;
    ok.hidden = !k; skjema.hidden = k || skjema.hidden;
    $("#kommerknapptekst").textContent = k ? "Du kommer" : "Jeg kommer";
    $("#kommer-tall").textContent = tall(KOMMER + (k ? 1 : 0));
    if (k) $("#kommerok-tekst").textContent = `Påminnelsen går til ${t.kommer.epost} kvelden før${t.kommer.runde ? ", med runden din" : ""}.`;
    avtrykk(slag);
  };
  knapp.addEventListener("click", () => { if (!t.kommer && !skjema.hidden) { skjema.hidden = true; knapp.setAttribute("aria-expanded", "false"); return; } apneKommer(); });
  $("#kommer-avbryt").addEventListener("click", () => { skjema.hidden = true; knapp.setAttribute("aria-expanded", "false"); knapp.focus(); });
  skjema.addEventListener("submit", e => {
    e.preventDefault();
    feil.hidden = true; felt.removeAttribute("aria-invalid");
    const v = felt.value.trim();
    const si = tekst => { feil.textContent = tekst; feil.hidden = false; felt.setAttribute("aria-invalid", "true"); felt.focus(); };
    if (!v) return si("Skriv e-postadressen din.");
    if (!epostOk(v)) return si("Adressen ser ikke riktig ut. Sjekk at den har @ og et domene.");
    t.kommer = { epost: v, runde: $("#kommer-runde").checked }; lagre();
    skjema.hidden = true; knapp.setAttribute("aria-expanded", "false");
    tegnKommer(true); tegnRunde(); ok.focus();
  });
  $("#angre").addEventListener("click", () => { t.kommer = null; lagre(); tegnKommer(false); tegnRunde(); knapp.focus(); beskjed("Du står ikke lenger på listen."); });

  // DEL: kopier lenken, del fra telefonen der det går, og kalenderen.
  const del = $("#delemeny"), delknapp = $("#delknapp");
  const lukkDel = () => { del.hidden = true; delknapp.setAttribute("aria-expanded", "false"); };
  delknapp.addEventListener("click", () => { del.hidden = !del.hidden; delknapp.setAttribute("aria-expanded", String(!del.hidden)); if (!del.hidden) $("button", del).focus(); });
  if (navigator.share) $("#delnative").hidden = false;
  $("#delnative").addEventListener("click", () => navigator.share({ title: marked.navn, url: "https://" + marked.lenke }).catch(() => {}));
  $("#kopier").addEventListener("click", () => {
    const ferdig = () => { beskjed("Lenken er kopiert."); lukkDel(); delknapp.focus(); };
    navigator.clipboard?.writeText("https://" + marked.lenke).then(ferdig, () => { beskjed(marked.lenke); lukkDel(); }) ?? ferdig();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !del.hidden) { lukkDel(); delknapp.focus(); } });
  document.addEventListener("click", e => { if (!del.hidden && !e.target.closest("#delemeny, #delknapp")) lukkDel(); });

  // NESTE MARKED (etter): «Jeg kommer» på høstmarkedet.
  const neste = $("#nesteknapp");
  const tegnNeste = () => { neste.setAttribute("aria-pressed", String(!!t.neste)); neste.textContent = t.neste ? "Du kommer" : "Jeg kommer"; };
  neste.addEventListener("click", () => { t.neste = t.neste ? null : { tid: Date.now() }; lagre(); tegnNeste(); if (t.neste) beskjed("Fint. Vi minner deg på det i september."); });

  // FÅ BESKJED OM NESTE MARKED
  const vs = $("#varselskjema"), vok = $("#varselok"), vfelt = $("#varsel-epost"), vfeil = $("#varsel-feil");
  const tegnVarsel = () => {
    vs.hidden = !!t.varsel; vok.hidden = !t.varsel;
    if (t.varsel) $("#varselok-tekst").textContent = `Vi skriver til ${t.varsel.epost} når det kommer et marked: ${t.varsel.omrader.join(", ")}.`;
  };
  vs.addEventListener("submit", e => {
    e.preventDefault();
    vfeil.hidden = true; vfelt.removeAttribute("aria-invalid");
    const omr = $$("input[name=omrade]:checked", vs).map(i => i.value);
    const si = (tekst, f) => { vfeil.textContent = tekst; vfeil.hidden = false; f.setAttribute("aria-invalid", "true"); f.focus(); };
    if (!omr.length) return si("Velg minst ett sted.", $("input[name=omrade]", vs));
    if (!vfelt.value.trim()) return si("Skriv e-postadressen din.", vfelt);
    if (!epostOk(vfelt.value)) return si("Adressen ser ikke riktig ut. Sjekk at den har @ og et domene.", vfelt);
    t.varsel = { epost: vfelt.value.trim(), omrader: omr }; lagre(); tegnVarsel(); vok.focus();
  });
  $("#varsel-angre").addEventListener("click", () => { t.varsel = null; lagre(); tegnVarsel(); vfelt.focus(); });

  if (t.anslag) $("#anslag-tall").textContent = `ca. ${tall(t.anslag)}`;
  tegnRunde(); tegnKommer(false); tegnNeste(); tegnVarsel();
}

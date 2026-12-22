// Blomstermarked, flate 3: arrangørens side (arrangor.html). Fjola arrangerer.
// Skjemaet for markedet med forhåndsvisning, invitasjoner, søknader, standplanen, markedsføringspakken, hvem som kommer og tallene etter.
{
  const { $, $$, t, lagre, bonder, varerFor, iPlan, standFor, kr, tall, pris, esc, bilde, ansikt, stempel, qr, torgplan, beskjed, marked, markedskort, rolig, H } = MK;
  MK.felles({ side: "arrangor", fase: true });
  const SOKERE = {
    enga: "Hei Fjola! Jeg har stauder og frø fra egen åker, og står gjerne ved siden av noen med plugger. Trenger ikke strøm.",
    rusk: "Har mange georgineknoller i år, og tar med noen buketter. Kan komme tidlig og hjelpe til med å rigge.",
  };
  const KANDIDATER = ["sjo", "kvist", "stille"];
  const ledige = () => Object.keys(t.plan).map(Number).filter(p => !t.plan[p]);
  const mnd = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];
  const ukedag = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];

  // 1. MARKEDET: feltene oppdaterer forhåndsvisningen og toppen mens man skriver.
  const skjema = $("#markedskjema");
  const verdier = () => ({ navn: $("#f-navn").value.trim() || "Uten navn", dato: $("#f-dato").value, fra: $("#f-fra").value, til: $("#f-til").value, sted: $("#f-sted").value.trim(), plasser: Number($("#f-plasser").value) || 8 });
  if (t.markedLagret) Object.entries(t.markedLagret).forEach(([k, v]) => { const f = $(`#f-${k}`); if (f) f.value = v; });
  const tegnForhand = () => {
    const v = verdier(), d = v.dato ? new Date(v.dato + "T12:00") : null;
    const kl = `${(v.fra || "10:00").slice(0, 2).replace(/^0/, "")}–${(v.til || "13:00").slice(0, 2).replace(/^0/, "")}`;
    $("#forhandskort").outerHTML = markedskort({ navn: v.navn, dag: d ? String(d.getDate()) : "?", mnd: d ? mnd[d.getMonth()] : "", ukedag: d ? ukedag[d.getDay()].slice(0, 3) : "", sted: v.sted.split(",")[0] || "Sted", tid: kl, lenke: "index.html" }).replace('class="markedskort"', 'class="markedskort" id="forhandskort"');
    $("#tittel-navn").textContent = v.navn;
    $("#status-dag").textContent = d ? `${ukedag[d.getDay()][0].toUpperCase() + ukedag[d.getDay()].slice(1)} ${d.getDate()}. ${mnd[d.getMonth()]}, ${kl}` : "Dato mangler";
  };
  skjema.addEventListener("input", tegnForhand);
  skjema.addEventListener("change", e => {
    if (e.target.name === "leie") { $("#leie-fast").hidden = e.target.value !== "fast"; $("#leie-andel").hidden = e.target.value !== "andel"; $("#leie-trekk").hidden = e.target.value === "gratis"; }
  });
  skjema.addEventListener("submit", e => {
    e.preventDefault();
    const navn = $("#f-navn");
    if (!navn.value.trim()) { navn.setAttribute("aria-invalid", "true"); navn.focus(); beskjed("Markedet må ha et navn."); return; }
    navn.removeAttribute("aria-invalid");
    t.markedLagret = { navn: navn.value.trim(), dato: $("#f-dato").value, fra: $("#f-fra").value, til: $("#f-til").value, sted: $("#f-sted").value };
    lagre();
    $("#lagret-tid").textContent = "Lagret. Markedets side er oppdatert.";
    beskjed("Lagret.");
  });

  // TOPPEN: plasser og hvor mange som kommer.
  const tegnStatus = () => {
    const med = iPlan().length;
    $("#status-plasser").textContent = `${med} av ${marked.plasser}`;
    $("#status-kommer").textContent = tall(marked.kommer + (t.kommer ? 1 : 0));
    const apne = Object.keys(SOKERE).filter(b => !t.soknad[b]).length;
    $("#nav-soknader").textContent = apne; $("#nav-soknader").hidden = !apne;
  };

  // 2. INVITER: de som er med, og de som kan inviteres, med søk.
  const tegnMed = () => {
    const med = iPlan();
    $("#medrad").innerHTML = `<p><b>Med på markedet</b> ${med.length} bønder</p><span class="fjesrad">${med.map(({ bonde }) => ansikt(bonde)).join("")}</span>${t.invitert.length ? `<p class="liten">Invitert: ${t.invitert.map(b => esc(bonder[b].navn)).join(", ")}. Venter på svar.</p>` : ""}`;
  };
  const tegnInviter = () => {
    const q = $("#bondesok").value.trim().toLowerCase();
    const liste = KANDIDATER.map(b => [b, bonder[b]]).filter(([, x]) => !q || `${x.navn} ${x.hvem} ${x.sted} ${x.om}`.toLowerCase().includes(q)).sort((a, b) => a[1].km - b[1].km);
    $("#inviterliste").innerHTML = liste.length ? liste.map(([b, x]) => {
      const inv = t.invitert.includes(b);
      return `<li class="inviterkort">${ansikt(b)}<div><b>${esc(x.navn)}</b><span>${esc(x.hvem)}, ${esc(x.sted)} · ${x.km} km unna</span><p>${esc(x.om)}</p></div><span class="folgertall">${tall(x.ig)}<small>følgere</small></span>
        <button type="button" class="innomknapp" data-inviter="${b}" aria-pressed="${inv}">${inv ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Invitert' : "Inviter"}</button></li>`;
    }).join("") : `<li class="liten">Ingen bønder passer «${esc(q)}». Bonden må ha en side på Blomsterkollektivet for å kunne inviteres.</li>`;
  };
  $("#bondesok").addEventListener("input", tegnInviter);

  // 3. SØKNADER
  const tegnSoknader = () => {
    $("#soknadliste").innerHTML = Object.entries(SOKERE).map(([b, hilsen]) => {
      const x = bonder[b], s = t.soknad[b], vs = varerFor(b);
      if (s) return `<li class="soknadkort ferdig"><span class="fjes fjes-hode"><img src="${x.hode}" alt=""></span><p><b>${esc(x.navn)}</b> ${s.svar === "ja" ? `er godkjent og står på plass ${standFor(b) ?? s.plass}.` : "fikk avslag."}</p><button type="button" class="lenkeknapp" data-angre-soknad="${b}">Angre</button></li>`;
      const fri = ledige();
      return `<li class="soknadkort bolgeflis" id="soknad-${b}">
        <div class="soknadhode">${ansikt(b)}<div><b>${esc(x.navn)}</b><span>${esc(x.hvem)}, ${esc(x.sted)} · ${tall(x.ig)} følgere</span></div></div>
        <blockquote class="soknadhilsen">${esc(hilsen)}</blockquote>
        <p class="bordtittel">Vil ta med<span>${vs.length} varer</span></p>
        <div class="soknadvarer"><div class="bordflate"><ul class="klynge">${vs.map(v => `<li>${bilde(v, v.navn)}</li>`).join("")}</ul></div>
          <ul class="minivarer">${vs.map(v => `<li><b>${esc(v.navn)}</b><span>${pris(v)} · ca. ${v.ca}</span></li>`).join("")}</ul></div>
        <div class="soknadvalg">
          ${fri.length ? `<label class="felt kort">Plass<select data-plassvalg="${b}">${fri.map(p => `<option value="${p}">Plass ${p}</option>`).join("")}</select></label>
          <button type="button" class="knapp liten-k" data-godkjenn="${b}">Godkjenn</button>` : `<p class="liten">Alle plassene er tatt. Øk antall plasser eller flytt noen.</p>`}
          <button type="button" class="lenkeknapp" data-avsla="${b}" aria-expanded="false" aria-controls="avslag-${b}">Avslå</button>
        </div>
        <form class="avslagskjema" id="avslag-${b}" hidden data-avslag="${b}">
          <label class="felt">Hilsen til ${esc(x.hvem)} (valgfritt)<textarea rows="2" placeholder="For eksempel: Fullt denne gangen, men du står først i køen til høsten."></textarea></label>
          <div class="skjemaknapper"><button class="knapp lett liten-k" type="submit">Send avslag</button></div>
        </form>
      </li>`;
    }).join("");
  };

  // 4. STANDPLAN: tegningen og listen. En bonde som flyttes til en tatt plass, bytter med den som står der.
  let valgt = null;
  const tegnPlan = () => {
    $("#planfigur").innerHTML = torgplan({ navn: true, knapper: true, valgt, tittel: "Standplanen. Trykk på en plass for å velge bonde." });
    const kan = [...new Set([...iPlan().map(x => x.bonde), ...Object.keys(SOKERE).filter(b => t.soknad[b]?.svar === "ja")])];
    $("#plassliste").innerHTML = Object.keys(t.plan).map(Number).map(p => `<li class="${valgt === p ? "valgt-plass" : ""}"><span class="plassnr">${p}</span>
      <label class="skjult" for="plass-${p}">Plass ${p}</label>
      <select id="plass-${p}" data-plass="${p}"><option value="">Ledig</option>${kan.map(b => `<option value="${b}"${t.plan[p] === b ? " selected" : ""}>${esc(bonder[b].navn)}</option>`).join("")}</select>
      ${p === 1 ? '<small>Ved inngangen</small>' : p === 4 || p === 5 ? "<small>Ved kafeen</small>" : ""}</li>`).join("");
  };
  const flytt = (p, b) => {
    const fra = standFor(b);
    if (b && fra && fra !== p) t.plan[fra] = t.plan[p] || null;
    t.plan[p] = b || null;
    lagre(); alt();
  };
  $("#planfigur").addEventListener("click", e => { const g = e.target.closest("[data-plass]"); if (g) { valgt = Number(g.dataset.plass); tegnPlan(); $(`#plass-${valgt}`).focus(); } });
  $("#planfigur").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.closest("[data-plass]")) { e.preventDefault(); e.target.closest("[data-plass]").dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
  $("#plassliste").addEventListener("change", e => { const s = e.target.closest("select"); if (s) { valgt = Number(s.dataset.plass); flytt(valgt, s.value); $(`#plass-${valgt}`).focus(); beskjed(s.value ? `${bonder[s.value].navn} står på plass ${valgt}.` : `Plass ${valgt} er ledig.`); } });

  // 5. MARKEDSFØRING. Rekkevidden er summen av følgerne til alle som er med. Det er hovedpoenget med et marked.
  const tegnRekkevidde = () => {
    const med = iPlan().map(x => x.bonde), sum = med.reduce((a, b) => a + bonder[b].ig, 0), meg = bonder.fjola.ig;
    const ep = med.reduce((a, b) => a + bonder[b].ep, 0), unike = Math.round(ep * .87 / 10) * 10;
    $("#rekkevidde").innerHTML = `
      <div class="rekketopp"><p>Sammen når dere</p><b class="rekkesum" data-tell="${sum}">${tall(sum)}</b><p>følgere på Instagram. Fjola alene når ${tall(meg)}. Det er <b>${(sum / meg).toLocaleString("nb-NO", { maximumFractionDigits: 1 })} ganger så mange</b>.</p></div>
      <div class="stolperad" aria-hidden="true"><span class="stolpenavn">Sammen</span><div class="stolpe">${med.map((b, i) => `<span style="flex:${bonder[b].ig};--i:${i}" title="${esc(bonder[b].navn)}: ${tall(bonder[b].ig)}">${bonder[b].ig / sum > .09 ? esc(bonder[b].hvem) : ""}</span>`).join("")}</div></div>
      <div class="stolperad alene" aria-hidden="true"><span class="stolpenavn">Fjola alene</span><div class="stolpe"><span style="width:${meg / sum * 100}%;--i:0">Fjola</span></div></div>
      <ul class="rekkeliste">${med.map((b, i) => `<li style="--i:${i}"><i aria-hidden="true"></i>${esc(bonder[b].navn)} <span>${esc(bonder[b].konto)}</span><b>${tall(bonder[b].ig)}</b></li>`).join("")}</ul>
      <p class="rekkeepost"><svg class="ikon" aria-hidden="true"><use href="#i-post"/></svg><span>Og ${tall(ep)} følger en av dere her på Blomsterkollektivet. Noen følger flere, så e-posten går til <b>${tall(unike)} adresser</b>.</span></p>`;
    tellOpp();
  };
  let talt = false;
  const tellOpp = () => {
    const el = $(".rekkesum"); if (!el || rolig) return;
    const mål = Number(el.dataset.tell);
    if (talt) { el.textContent = tall(mål); return; }
    new IntersectionObserver(([x], o) => {
      if (!x.isIntersecting) return; o.disconnect(); talt = true;
      const t0 = performance.now();
      const steg = n => { const k = Math.min(1, (n - t0) / 1400), e = 1 - (1 - k) ** 3; el.textContent = tall(mål * e); if (k < 1) requestAnimationFrame(steg); };
      requestAnimationFrame(steg);
      $("#rekkevidde").classList.add("vokser");
    }, { threshold: .5 }).observe(el);
  };

  // Pakken: plakat, innlegg og story, med ekte QR-kode til markedet. Bygget fra markedet og bøndene.
  const tegnPakke = () => {
    const med = iPlan(), hoder = med.flatMap(({ bonde }) => varerFor(bonde).filter(v => v.hode).slice(0, 2)).slice(0, 10);
    const klynge = (n, kl = "") => `<ul class="klynge ${kl}" aria-hidden="true">${hoder.slice(0, n).map(v => `<li><img src="${v.hode}" alt=""></li>`).join("")}</ul>`;
    const navn = $("#tittel-navn").textContent;
    $("#pakkeflater").innerHTML = `
      <li class="pakkeflis plakatflis-a3">
        <div class="plakatark" id="plakatark" role="img" aria-label="Plakat i A3: ${esc(navn)}, lørdag 15. mai kl. 10–13, med bøndene og QR-kode">
          <i class="m-tulipan pa-pynt1" aria-hidden="true"></i><i class="m-anemone pa-pynt2" aria-hidden="true"></i>
          <p class="pa-over">Plantemarked</p>
          <p class="pa-tittel">${esc(navn)}</p>
          <p class="pa-dag">Lørdag 15. mai · kl. 10–13</p>
          ${klynge(8, "pa-klynge")}
          <ul class="pa-bonder">${med.map(({ plass, bonde }) => `<li><b>${plass}</b>${esc(bonder[bonde].navn)}</li>`).join("")}</ul>
          <div class="pa-bunn"><span class="pa-logo">Blomster&shy;kollektivet</span><span class="pa-qr">${qr("marked", { blomst: H + "sensation.webp", tittel: "QR-kode til markedets side" })}<span>Se hva bøndene tar med</span></span></div>
        </div>
        <div class="pakketekst"><b>Plakat, A3</b><span>Til butikkvinduer, biblioteket og oppslagstavla.</span>
          <div class="skjemaknapper"><button type="button" class="knapp liten-k" id="skriv-plakat"><svg class="ikon" aria-hidden="true"><use href="#i-skriv"/></svg>Skriv ut</button></div></div>
      </li>
      <li class="pakkeflis">
        <div class="instaramme"><p class="insta-hode"><span class="fjes"><img src="../../assets/folk/fjola.jpg" alt="" style="--fokus:55% 35%"></span><span><b>blomivase</b> og ${med.length - 1} andre</span></p>
          <div class="instaruten" role="img" aria-label="Instagram-innlegg: blomster fra alle bøndene, navnet og datoen">
            ${klynge(8, "ir-klynge")}
            ${stempel("BRYNE TORG · KL. 10–13 ·", "15/5", "ir-stempel")}
            <p class="ir-tekst"><b>${esc(navn)}</b><span>Lørdag 15. mai · ${med.length} bønder</span></p>
          </div></div>
        <div class="pakketekst"><b>Innlegg</b><span>Som samarbeid, med alle bøndene som avsendere.</span>
          <div class="skjemaknapper"><button type="button" class="knapp lett liten-k" data-last-ned="innlegget">Last ned</button></div></div>
      </li>
      <li class="pakkeflis">
        <div class="instastory" role="img" aria-label="Instagram-story: navnet, datoen, blomstene og en lenke til markedet">
          <p class="st-over">Plantemarked</p>
          <p class="st-tittel">${esc(navn)}</p>
          <p class="st-dag">Lør 15. mai · 10–13</p>
          ${klynge(6, "st-klynge")}
          <p class="st-lenke"><svg class="ikon" aria-hidden="true"><use href="#i-lenke"/></svg>${esc(marked.lenke.replace("blomsterkollektivet.no", "blomsterkollektivet.no"))}</p>
        </div>
        <div class="pakketekst"><b>Story</b><span>Med lenke-klistremerke til markedets side.</span>
          <div class="skjemaknapper"><button type="button" class="knapp lett liten-k" data-last-ned="storyen">Last ned</button></div></div>
      </li>`;
    $("#delingstekst").value = `Plantemarked på Bryne torg lørdag 15. mai, kl. 10–13!\n\n${med.length} blomsterbønder på samme torg: ${med.map(({ bonde }) => bonder[bonde].konto).join(" ")}\n\nPluggplanter, stauder, georginer og buketter. Se hva hver bonde tar med, og planlegg runden din: ${marked.lenke}\n\nBetal med Vipps eller kort på standen.`;
  };
  const tegnEpost = () => {
    const med = iPlan().map(x => x.bonde), ep = med.reduce((a, b) => a + bonder[b].ep, 0), unike = Math.round(ep * .87 / 10) * 10;
    const hoder = med.flatMap(b => varerFor(b).filter(v => v.hode).slice(0, 1)).slice(0, 6);
    $("#epostflate").innerHTML = `
      <h3>E-post til følgerne</h3>
      <p class="liten">Går til alle som følger en av bøndene her. Hver får den fra bonden de følger.</p>
      <dl class="epostplan"><div><dt>Mottakere</dt><dd>${tall(unike)} adresser</dd></div><div><dt>Sendes</dt><dd>Torsdag 6. mai kl. 18</dd></div><div><dt>Påminnelse</dt><dd>Fredag 14. mai, til dem som kommer</dd></div></dl>
      <div class="epost-kort">
        <dl class="epost-hode"><div><dt>Fra</dt><dd>Søra hagen via Blomsterkollektivet</dd></div><div><dt>Emne</dt><dd>${med.length} blomsterbønder på Bryne torg 15. mai</dd></div></dl>
        <div class="epost-kropp">
          <p class="epost-logo">Blomsterkollektivet</p>
          <p class="epost-fra">${ansikt("sora", "ansikt")}<span><b>Sølvi, Søra hagen</b>står på plass ${standFor("sora") || 2}</span></p>
          <h3>Møt meg på Bryne torg</h3>
          <p>Lørdag 15. mai, kl. 10–13. Vi er ${med.length} bønder på samme torg. Se hva hver av oss tar med, og hold av det du vil ha.</p>
          <p class="epost-hoder">${hoder.map(v => `<img src="${v.hode}" alt="">`).join("")}</p>
          <span class="epost-knapp">Se hva vi tar med</span>
        </div>
        <p class="epost-fot">Du får denne fordi du følger Søra hagen. <u>Meld av</u></p>
      </div>
      <div class="skjemaknapper">${t.epostGodkjent ? `<p class="godkjentlinje"><svg class="ikon" aria-hidden="true"><use href="#i-hake"/></svg>Godkjent. Sendes 6. mai kl. 18.</p><button type="button" class="lenkeknapp" id="angre-epost">Angre</button>` : `<button type="button" class="knapp" id="godkjenn-epost">Godkjenn utsendelsen</button>`}</div>`;
  };

  // 6. HVEM KOMMER: tallet, hvordan det har vokst, og hvor folk kom fra.
  const tegnKommer = () => {
    const dager = [3, 5, 4, 8, 6, 31, 22, 12, 9, 7, 10, 8, 6, 9, 11, 64, 48, 27, 21, 18, 26, 23];
    let sum = 0; const akk = dager.map(d => (sum += d));
    const n = marked.kommer + (t.kommer ? 1 : 0), maks = Math.max(...dager);
    const kilder = [["Lenken på Instagram", 48], ["E-posten til følgerne", 31], ["QR-koden på plakaten", 12], ["Forsiden og kartet", 9]];
    $("#kommerflate").innerHTML = `
      <div class="kommertall"><b>${tall(n)}</b><span>har sagt de kommer</span></div>
      <figure class="dagstolper"><figcaption class="skjult">Nye per dag de siste 22 dagene</figcaption>
        <ol>${dager.map((d, i) => `<li style="--h:${d / maks}" title="${d} nye"><span class="skjult">Dag ${i + 1}: ${d} nye, ${akk[i]} til sammen</span></li>`).join("")}</ol>
        <p class="dagmerker" aria-hidden="true"><span>Publisert 23. april</span><span style="left:${5 / 21 * 100}%">Innlegget</span><span style="left:${15 / 21 * 100}%">E-posten</span><span class="ide">I dag</span></p>
      </figure>
      <ul class="kildeliste">${kilder.map(([k, p]) => `<li><span>${k}</span><i style="--p:${p}%" aria-hidden="true"></i><b>${p} %</b></li>`).join("")}</ul>
      <p class="liten">Påminnelsen går til alle ${tall(n)} fredag 14. mai kl. 18, med runden til dem som har laget en.</p>`;
  };

  // 7. ETTER MARKEDET
  const OMS = { fjola: 14820, sora: 8950, marte: 11230, lyng: 7410, straa: 10680, haa: 8150 };
  const tegnEtter = () => {
    const med = iPlan(), maks = Math.max(...Object.values(OMS));
    $("#etterflate").innerHTML = `
      <ul class="ettertall arrtall">
        <li><b>486</b>kjøp med QR-koden</li>
        <li><b>${kr(Object.values(OMS).reduce((a, b) => a + b, 0))}</b>solgt med QR-koden</li>
        <li><b>2 310</b>planter og buketter</li>
        <li><b>+312</b>nye følgere hos bøndene</li>
      </ul>
      <label class="felt anslag">Hvor mange tror du kom innom?<input type="number" id="anslag" value="${t.anslag ?? 1000}" step="50" min="0" inputmode="numeric"><small>Står på markedets side som ditt anslag.</small></label>
      <h3 class="ettertittel">Salget per stand</h3>
      <ul class="standsalg">${med.map(({ plass, bonde }) => `<li><span class="plassnr">${plass}</span><span>${esc(bonder[bonde].navn)}</span><i style="--p:${(OMS[bonde] || 4000) / maks * 100}%" aria-hidden="true"></i><b>${kr(OMS[bonde] || 4000)}</b></li>`).join("")}</ul>
      <p class="liten">Standleien på ${kr(marked.standleie)} er trukket fra hver bonde sitt salg. Pengene kommer på konto mandag.</p>
      <div class="skjemaknapper">${t.takkSendt ? `<p class="godkjentlinje"><svg class="ikon" aria-hidden="true"><use href="#i-hake"/></svg>Takken er sendt, med datoen for høstmarkedet.</p>` : `<button type="button" class="knapp" id="send-takk">Send takk og neste dato til de ${tall(marked.kommer)}</button>`}<button type="button" class="knapp lett" id="neste-marked">Sett opp høstmarkedet</button></div>`;
  };

  const alt = () => { tegnStatus(); tegnMed(); tegnInviter(); tegnSoknader(); tegnPlan(); tegnRekkevidde(); tegnPakke(); tegnEpost(); tegnKommer(); tegnEtter(); tegnForhand(); };

  // KLIKK
  document.addEventListener("click", e => {
    const k = e.target.closest("button"); if (!k) return;
    const d = k.dataset;
    if (d.inviter) {
      const b = d.inviter, i = t.invitert.indexOf(b);
      if (i >= 0) t.invitert.splice(i, 1); else t.invitert.push(b);
      lagre(); tegnInviter(); tegnMed(); $(`[data-inviter="${b}"]`).focus();
      if (i < 0) beskjed(`${bonder[b].navn} er invitert. ${bonder[b].hvem} får beskjed på e-post.`);
      return;
    }
    if (d.godkjenn) {
      const b = d.godkjenn, p = Number($(`[data-plassvalg="${b}"]`).value), kort = $(`#soknad-${b}`);
      kort.insertAdjacentHTML("beforeend", `<p class="avtrykk slaas godkjent-stempel" aria-hidden="true">Godkjent<small>PLASS ${p}</small></p>`);
      setTimeout(() => { t.soknad[b] = { svar: "ja", plass: p }; t.plan[p] = b; lagre(); alt(); $(`[data-angre-soknad="${b}"]`)?.focus(); beskjed(`${bonders(b)} står på plass ${p}. Bonden får beskjed.`); }, rolig ? 0 : 750);
      return;
    }
    if (d.avsla) { const f = $(`#avslag-${d.avsla}`); f.hidden = !f.hidden; k.setAttribute("aria-expanded", String(!f.hidden)); if (!f.hidden) $("textarea", f).focus(); return; }
    if (d.angreSoknad) {
      const b = d.angreSoknad, p = standFor(b);
      if (p) t.plan[p] = null;
      delete t.soknad[b]; lagre(); alt(); return;
    }
    if (k.id === "kopier-tekst") { const v = $("#delingstekst").value; navigator.clipboard?.writeText(v).then(() => beskjed("Teksten er kopiert."), () => { $("#delingstekst").select(); beskjed("Merket. Kopier med Cmd+C."); }); return; }
    if (k.id === "godkjenn-epost") { t.epostGodkjent = true; lagre(); tegnEpost(); $("#angre-epost").focus(); beskjed("E-posten er godkjent. Ingenting sendes i skissen."); return; }
    if (k.id === "angre-epost") { t.epostGodkjent = false; lagre(); tegnEpost(); $("#godkjenn-epost").focus(); return; }
    if (k.id === "skriv-plakat") {
      document.documentElement.classList.add("skriver-plakat");
      addEventListener("afterprint", () => document.documentElement.classList.remove("skriver-plakat"), { once: true });
      print(); return;
    }
    if (d.lastNed) { beskjed(`I skissen lastes ikke ${d.lastNed} ned.`); return; }
    if (k.id === "send-takk") { t.takkSendt = true; lagre(); tegnEtter(); beskjed("Takken er sendt. Ingenting sendes i skissen."); return; }
    if (k.id === "neste-marked") { beskjed("Høstmarkedet får samme bønder og plan. Ikke tegnet."); }
  });
  const bonders = b => bonder[b].navn;
  document.addEventListener("submit", e => {
    const b = e.target.dataset.avslag; if (!b) return;
    e.preventDefault(); t.soknad[b] = { svar: "nei" }; lagre(); alt(); beskjed(`Avslaget er sendt til ${bonder[b].hvem}.`);
  });
  document.addEventListener("change", e => { if (e.target.id === "anslag") { t.anslag = Number(e.target.value); lagre(); } });

  alt();
  if (document.documentElement.dataset.fase === "etter") $("#etter").classList.add("fremhevet");
}

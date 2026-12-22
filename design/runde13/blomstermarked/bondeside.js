// Blomstermarked, flate 4: bondens side for markedet (bonde.html). Marte, Blomster i Byen.
// Invitasjonen fra Fjola, søknad til andre markeder, «Dette tar jeg med», QR-plakaten, det som er holdt av, og salget i dag.
{
  const { $, $$, t, lagre, bonder, varer, varerFor, vare, typer, iPlan, standFor, kr, tall, pris, esc, bilde, ansikt, stempel, qr, beskjed, marked, markedskort, rolig, H, epostOk } = MK;
  MK.felles({ side: "bonde", fase: true });
  const etter = document.documentElement.dataset.fase === "etter";
  const plass = () => standFor("marte") || 3;

  // Bordet: det Marte har lagt ut. Starter med varene fra dataene, og huskes når det endres.
  const mine = () => t.bonde.varer || varer.filter(v => v.bonde === "marte").map(v => ({ ...v }));
  const settMine = liste => { t.bonde.varer = liste; lagre(); };

  // 1. INVITASJONEN
  const tegnInvitasjon = () => {
    const med = iPlan(), sum = med.reduce((a, { bonde }) => a + bonder[bonde].ig, 0), s = t.bonde.svar;
    $("#invitasjonsflis").innerHTML = `
      <div class="invkort">${markedskort({})}</div>
      <div class="invtekst">
        <p class="invfra">${ansikt("fjola")}<span><b>Fjola, Blom i vase</b>inviterer deg</span></p>
        <blockquote class="soknadhilsen">Hei Marte! Det hadde vært så fint med Scoop på torget. Du står ved siden av Søra hagen.</blockquote>
        <dl class="invfakta">
          <div><dt>Når</dt><dd>Lørdag 15. mai, kl. 10–13</dd></div>
          <div><dt>Hvor</dt><dd>Bryne torg, plass ${plass()}</dd></div>
          <div><dt>Standleie</dt><dd>${kr(marked.standleie)}, trekkes fra salget</dd></div>
          <div><dt>Sammen når dere</dt><dd>${tall(sum)} følgere</dd></div>
        </dl>
        ${s === "ja" ? `<p class="svarlinje"><svg class="ikon" aria-hidden="true"><use href="#i-hake"/></svg>Du er med. Gjør klart det du tar med, og skriv ut QR-plakaten.</p><button type="button" class="lenkeknapp" data-svar="">Angre svaret</button>`
          : s === "nei" ? `<p class="svarlinje nei">Du har takket nei. Fjola har fått beskjed.</p><button type="button" class="lenkeknapp" data-svar="">Angre svaret</button>`
          : `<div class="skjemaknapper"><button type="button" class="knapp" data-svar="ja">Bli med</button><button type="button" class="knapp lett" data-svar="nei">Nei takk</button></div><p class="liten">Svar innen 15. april. Plassen holdes til da.</p>`}
      </div>
      ${s === "ja" ? `<p class="avtrykk medstempel" aria-hidden="true">Med!<small>PLASS ${plass()} · 15. MAI</small></p>` : ""}`;
  };

  // 2. SØK OM PLASS på andre markeder
  const ANDRE = [
    { id: "ullandhaug", navn: "Plantemarked på Ullandhaug", dag: "17", mnd: "april", ukedag: "lør", sted: "Ullandhaug gård", tid: "11–14", arr: "Blom i vase", igjen: 3, bs: ["fjola", "straa", "haa", "sjo"] },
    { id: "egersund", navn: "Plantemarked i Egersund", dag: "8", mnd: "mai", ukedag: "lør", sted: "Torget i Egersund", tid: "10–13", arr: "Lyngbakken", igjen: 5, bs: ["lyng", "sora", "enga", "kvist", "stille"] },
  ];
  const tegnSok = () => {
    $("#sokliste").innerHTML = ANDRE.map(m => {
      const sendt = t.bonde.sokt[m.id];
      return `<li class="sokkort">
        ${markedskort({ navn: m.navn, dag: m.dag, mnd: m.mnd, ukedag: m.ukedag, sted: m.sted, tid: m.tid, lenke: "#sok", bs: m.bs })}
        <div class="sokinfo"><p>Arrangør: <b>${esc(m.arr)}</b> · ${m.igjen} plasser igjen</p>
        ${sendt ? `<p class="svarlinje"><svg class="ikon" aria-hidden="true"><use href="#i-hake"/></svg>Søknaden er sendt. Du får svar på e-post.</p><button type="button" class="lenkeknapp" data-trekk="${m.id}">Trekk søknaden</button>`
          : `<button type="button" class="knapp lett liten-k" data-sok="${m.id}" aria-expanded="false" aria-controls="sok-${m.id}">Søk om plass</button>
          <form class="sokskjema" id="sok-${m.id}" data-sokskjema="${m.id}" hidden novalidate>
            <fieldset class="valgfelt"><legend>Hva tar du med?</legend><div class="omradevalg">${mine().slice(0, 6).map(v => `<label><input type="checkbox" name="vare" value="${v.id}" checked>${esc(v.navn)}</label>`).join("")}</div></fieldset>
            <label class="felt">Hilsen til arrangøren<textarea rows="2" placeholder="For eksempel hvor mye du tar med, og om du trenger strøm."></textarea></label>
            <label class="avkryss"><input type="checkbox"> Jeg trenger strøm</label>
            <p class="feil" hidden></p>
            <div class="skjemaknapper"><button class="knapp liten-k" type="submit">Send søknaden</button></div>
          </form>`}
        </div></li>`;
    }).join("");
  };

  // 3. DETTE TAR JEG MED: plantebiblioteket som en klynge, en egen vare, og bordet med pris og antall som kan endres.
  const BIBLIOTEK = [["candy", "Scoop Candy"], ["lavender", "Scoop Lavender"], ["marshmallow", "Scoop Marshmallow"], ["raspberry-ripple", "Scoop Raspberry Ripple"], ["red-velvet", "Scoop Red Velvet"], ["sweet-cherry", "Scoop Sweet Cherry"], ["banana", "Scoop Banana"], ["bonbon-french-vanilla", "Bon Bon French Vanilla"], ["bonbon-punch", "Bon Bon Punch"], ["bonbon-sweetness", "Bon Bon Sweetness"], ["focal-popsicle", "Focal Popsicle"], ["focal-white", "Focal White"], ["hoop-strawberry", "Hoop Strawberry"], ["purity", "Kosmos Purity"], ["sensation", "Kosmos Sensation"], ["zinnia-korall", "Zinnia Korall"], ["zinnia-queen", "Zinnia Queen Lime"], ["ringblomst", "Ringblomst"], ["kornblomst", "Kornblomst"], ["nigella", "Jomfru i det grønne"], ["evighet", "Evighetsblomst"]];
  const tegnBibliotek = () => {
    const q = $("#biblioteksok").value.trim().toLowerCase(), har = new Set(mine().map(v => v.navn));
    const treff = BIBLIOTEK.filter(([, n]) => !q || n.toLowerCase().includes(q));
    $("#biblioteksklynge").innerHTML = treff.length ? treff.map(([f, n]) => `<li${har.has(n) ? ' class="i-runden"' : ""}><button type="button" data-bib="${f}" aria-label="${esc(n)}${har.has(n) ? ", ligger på bordet" : ". Legg på bordet"}"><img src="${H + f}.webp" alt=""><span class="hodelapp" aria-hidden="true"><b>${esc(n)}</b>${har.has(n) ? "På bordet" : "Legg på bordet"}</span></button></li>`).join("")
      : `<li class="ingen-treff">Ingen sorter heter «${esc(q)}». Skriv den inn som egen vare under.</li>`;
  };
  const tegnBord = ny => {
    const l = mine(), n = l.reduce((a, v) => a + Number(v.ca || 0), 0), verdi = l.reduce((a, v) => a + v.pris * v.ca, 0);
    $("#bordsum").textContent = l.length ? `${l.length} varer, omtrent ${tall(n)} stykk. Selges alt, er det ${kr(verdi)}.` : "Bordet er tomt.";
    $("#redigerliste").innerHTML = l.map(v => `<li class="redigerrad${ny === v.id ? " ny" : ""}" data-rad="${v.id}">
      <span class="varebilde">${bilde(v)}</span>
      <span class="varenavn"><b>${esc(v.navn)}</b>${typer[v.type]}</span>
      <label class="smafelt">Pris<input type="number" min="0" value="${v.pris}" data-felt="pris" data-id="${v.id}" inputmode="numeric"><span>kr</span></label>
      <label class="smafelt">Antall<input type="number" min="0" value="${v.ca}" data-felt="ca" data-id="${v.id}" inputmode="numeric"><span>ca.</span></label>
      <label class="avkryss liten-avkryss"><input type="checkbox" data-felt="hold" data-id="${v.id}"${v.hold ? " checked" : ""}> Kan holdes av</label>
      <button type="button" class="fjern" data-fjern="${v.id}" aria-label="Ta ${esc(v.navn)} av bordet">×</button>
    </li>`).join("");
    tegnBibliotek();
  };
  $("#biblioteksok").addEventListener("input", tegnBibliotek);
  $("#egenvare").addEventListener("submit", e => {
    e.preventDefault();
    const navn = $("#ev-navn"), feil = $("#ev-feil");
    feil.hidden = true; navn.removeAttribute("aria-invalid");
    if (!navn.value.trim()) { feil.textContent = "Skriv hva varen heter."; feil.hidden = false; navn.setAttribute("aria-invalid", "true"); navn.focus(); return; }
    const type = $("#ev-type").value, tegning = { bukett: "tulipan", staude: "revebjelle", plugg: "knopp", knoll: "georgine", fro: "skabiosa" }[type];
    const v = { id: `egen-${Date.now()}`, bonde: "marte", navn: navn.value.trim(), type, pris: Number($("#ev-pris").value) || 0, ca: Number($("#ev-antall").value) || 1, tegning, hold: type === "bukett" };
    settMine([...mine(), v]); tegnBord(v.id); navn.value = "";
    beskjed(`${v.navn} ligger på bordet.`);
  });

  // 4. QR-PLAKATEN: ekte QR-kode til plassen.
  const tegnPlakat = () => {
    const p = plass(), forste = mine().find(v => v.hode);
    $("#standplakat").innerHTML = `
      <p class="sp-plass">Plass ${p}</p>
      <p class="sp-navn">Blomster i Byen</p>
      <div class="sp-qr">${qr("s" + p, { blomst: forste?.hode || H + "candy.webp", tittel: `QR-kode til plass ${p}, Blomster i Byen` })}</div>
      <p class="sp-gjor">Skann, legg i kurven og betal</p>
      <p class="sp-hvordan">Vipps eller kort · vis «Betalt» til Marte</p>
      <p class="sp-adresse">blomsterkollektivet.no/m/bryne27/s${p}</p>`;
  };

  // 5. HOLDT AV: kunder som har holdt av, og leseren selv hvis det er holdt av noe fra Marte på markedets side.
  const KUNDER = [["Ingrid H.", [["m1", 3], ["m2", 2]]], ["Kari S.", [["m2", 4]]], ["Tone B.", [["m1", 2], ["m5", 3]]], ["Ole M.", [["m1", 1]]], ["Siv L.", [["m2", 2]]]];
  const tegnHoldt = () => {
    const meg = Object.entries(t.holdt).filter(([id, n]) => n && mine().some(v => v.id === id));
    const liste = [...(meg.length ? [["Deg, fra skissen", meg]] : []), ...KUNDER].map(([navn, l]) => [navn, l.filter(([id]) => vare(id))]).filter(([, l]) => l.length);
    const antall = liste.reduce((a, [, l]) => a + l.reduce((b, [, n]) => b + n, 0), 0);
    const pakket = liste.filter(([n]) => t.bonde.pakket.includes(n)).length;
    $("#holdtflate").innerHTML = `
      <p class="holdtsum"><b>${antall}</b> til <b>${liste.length}</b> kunder. ${pakket} av ${liste.length} er pakket.</p>
      <ul class="pakkeliste-m">${liste.map(([navn, l]) => `<li class="${t.bonde.pakket.includes(navn) ? "pakket" : ""}">
        <label class="avkryss"><input type="checkbox" data-pakk="${esc(navn)}"${t.bonde.pakket.includes(navn) ? " checked" : ""}><span><b>${esc(navn)}</b></span></label>
        <ul class="rundevarer">${l.map(([id, n]) => `<li><span class="rundevare">${bilde(vare(id))}${n} × ${esc(vare(id).navn)}</span></li>`).join("")}</ul>
        <span class="holdtpris">${kr(l.reduce((a, [id, n]) => a + vare(id).pris * n, 0))}</span>
      </li>`).join("")}</ul>
      <p class="liten">Det som ikke er hentet kl. 11, går tilbake på bordet. Kunden får beskjed kl. 10.30.</p>`;
  };

  // 6. SALGET I DAG: kjøpene med QR-koden, fra telefonen og noen funnet på. Hvor mye som er solgt av hver vare, og «Utsolgt».
  const tid = ms => new Date(ms).toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });
  const kl = (h, m) => new Date(2027, 4, 15, h, m).getTime();
  const TIDLIGERE = [[kl(10, 2), [["m1", 3]]], [kl(10, 5), [["m2", 2], ["m5", 1]]], [kl(10, 9), [["m3", 4]]], [kl(10, 14), [["m1", 2], ["m3", 1]]], [kl(10, 21), [["m5", 3]]], [kl(10, 26), [["m2", 1]]], [kl(10, 33), [["m1", 6]]]];
  const salg = () => {
    const p = plass();
    const fra = TIDLIGERE.map(([tt, l], i) => ({ tid: tt, linjer: l.filter(([id]) => vare(id)).map(([id, n]) => [id, n, vare(id).pris]), kode: `${p}-0${String(i + 12).padStart(2, "0")}` }));
    const tel = t.betalt.filter(b => b.plass === p).map(b => ({ ...b, fraTelefon: true }));
    const her = (t.bonde.salg || []).map(b => ({ ...b }));
    return [...fra, ...tel, ...her].map(b => ({ ...b, sum: b.linjer.reduce((a, [, n, pr]) => a + n * pr, 0) })).sort((a, b) => b.tid - a.tid);
  };
  const tegnSalg = nyKode => {
    const s = salg(), sum = s.reduce((a, b) => a + b.sum, 0), l = mine();
    const solgt = id => s.reduce((a, b) => a + b.linjer.filter(([x]) => x === id).reduce((c, [, n]) => c + n, 0), 0);
    $("#salgsflate").innerHTML = `
      <div class="salgstopp"><div><b class="salgssum">${kr(sum)}</b><span>${s.length} kjøp · standleie ${kr(marked.standleie)} trekkes fra</span></div>
        <button type="button" class="knapp" id="lag-kjop" data-bare="for">Lag et kjøp</button></div>
      <div class="salgsdeler">
        <ol class="salgsfeed">${s.slice(0, 8).map(b => `<li class="${b.kode === nyKode ? "ny" : ""}"><span class="salgstid">${tid(b.tid)}</span><span class="salgslinjer">${b.linjer.map(([id, n]) => `${n} × ${esc(vare(id)?.navn || "vare")}`).join(", ")}${b.fraTelefon ? ' <em>fra telefonen din</em>' : ""}</span><b>${kr(b.sum)}</b><span class="betaltmerke">Betalt</span></li>`).join("")}</ol>
        <ul class="solgtliste">${l.map(v => { const n = solgt(v.id), ut = t.bonde.utsolgt.includes(v.id); return `<li class="${ut ? "ute-m" : ""}">
          <span class="varebilde">${bilde(v)}</span><span class="solgtnavn"><b>${esc(v.navn)}</b>${n} av ca. ${v.ca} solgt</span>
          <i style="--p:${Math.min(100, n / v.ca * 100)}%" aria-hidden="true"></i>
          <button type="button" class="innomknapp" data-utsolgt="${v.id}" aria-pressed="${ut}">${ut ? "Utsolgt" : "Merk utsolgt"}</button></li>`; }).join("")}</ul>
      </div>`;
  };

  // KLIKK
  document.addEventListener("click", e => {
    const k = e.target.closest("button"); if (!k) return;
    const d = k.dataset;
    if ("svar" in d) {
      t.bonde.svar = d.svar || null; lagre(); tegnInvitasjon();
      if (d.svar === "ja") beskjed("Du er med. Fjola har fått beskjed."); else if (d.svar === "nei") beskjed("Fjola har fått beskjed.");
      $("#invitasjonsflis [data-svar]")?.focus();
      return;
    }
    if (d.sok) { const f = $(`#sok-${d.sok}`); f.hidden = !f.hidden; k.setAttribute("aria-expanded", String(!f.hidden)); if (!f.hidden) $("textarea", f).focus(); return; }
    if (d.trekk) { delete t.bonde.sokt[d.trekk]; lagre(); tegnSok(); return; }
    if (d.bib) {
      const navn = BIBLIOTEK.find(([f]) => f === d.bib)[1], l = mine();
      if (l.some(v => v.navn === navn)) { beskjed(`${navn} ligger allerede på bordet.`); $(`[data-rad] input[data-felt="ca"]`, $("#redigerliste").children[l.findIndex(v => v.navn === navn)])?.focus(); return; }
      const v = { id: `bib-${d.bib}`, bonde: "marte", navn, type: "plugg", pris: navn.includes("Scoop") || navn.includes("Bon Bon") || navn.includes("Focal") || navn.includes("Hoop") ? 45 : 35, ca: 20, hode: `${H + d.bib}.webp` };
      settMine([...l, v]); tegnBord(v.id); beskjed(`${navn} ligger på bordet. Sett pris og antall.`);
      return;
    }
    if (d.fjern) { const v = vare(d.fjern); settMine(mine().filter(x => x.id !== d.fjern)); tegnBord(); beskjed(`${v.navn} er tatt av bordet.`); return; }
    if (d.utsolgt) {
      const id = d.utsolgt, i = t.bonde.utsolgt.indexOf(id);
      if (i >= 0) t.bonde.utsolgt.splice(i, 1); else t.bonde.utsolgt.push(id);
      lagre(); tegnSalg(); $(`[data-utsolgt="${id}"]`).focus();
      beskjed(i >= 0 ? `${vare(id).navn} er tilbake på bordet.` : `${vare(id).navn} står som utsolgt på telefonene.`);
      return;
    }
    if (k.id === "lag-kjop") {
      const l = mine().filter(v => !t.bonde.utsolgt.includes(v.id)); if (!l.length) return;
      const v = l[Math.floor(Math.random() * l.length)], n = 1 + Math.floor(Math.random() * 3);
      const siste = salg()[0]?.tid || kl(10, 40);
      const b = { tid: siste + 60000 * (1 + Math.floor(Math.random() * 4)), linjer: [[v.id, n, v.pris]], kode: `${plass()}-${String(60 + (t.bonde.salg || []).length)}` };
      t.bonde.salg = [...(t.bonde.salg || []), b]; lagre(); tegnSalg(b.kode); $("#lag-kjop").focus();
      beskjed(`Pling. ${kr(n * v.pris)} betalt.`);
      return;
    }
    if (k.id === "skriv-qr") {
      document.documentElement.classList.add("skriver-qr");
      addEventListener("afterprint", () => document.documentElement.classList.remove("skriver-qr"), { once: true });
      print();
    }
  });
  document.addEventListener("change", e => {
    const el = e.target, d = el.dataset;
    if (d.felt) {
      const l = mine().map(v => v.id === d.id ? { ...v, [d.felt]: d.felt === "hold" ? el.checked : Math.max(0, Number(el.value) || 0) } : v);
      settMine(l); tegnBord(); $(`[data-felt="${d.felt}"][data-id="${d.id}"]`)?.focus();
      return;
    }
    if (d.pakk) {
      const n = d.pakk, i = t.bonde.pakket.indexOf(n);
      if (el.checked && i < 0) t.bonde.pakket.push(n); else if (!el.checked && i >= 0) t.bonde.pakket.splice(i, 1);
      lagre(); tegnHoldt(); $(`[data-pakk="${CSS.escape(n)}"]`)?.focus();
    }
  });
  document.addEventListener("submit", e => {
    const id = e.target.dataset.sokskjema; if (!id) return;
    e.preventDefault();
    const valgt = $$("input[name=vare]:checked", e.target), feil = $(".feil", e.target);
    if (!valgt.length) { feil.textContent = "Velg minst én vare."; feil.hidden = false; $("input[name=vare]", e.target).focus(); return; }
    t.bonde.sokt[id] = { varer: valgt.map(i => i.value), tid: Date.now() }; lagre(); tegnSok();
    beskjed("Søknaden er sendt.");
  });

  tegnInvitasjon(); tegnSok(); tegnBord(); tegnPlakat(); tegnHoldt(); tegnSalg();
  if (etter) $("#salg").classList.add("fremhevet");
}

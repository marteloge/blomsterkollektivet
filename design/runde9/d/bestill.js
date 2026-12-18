(() => {
  const $ = (id) => document.getElementById(id);
  const STORRELSER = PAKKER.map((p) => p.n);
  const pakke = (n) => PAKKER.find((p) => p.n === n);

  /* ---------- tilstand ---------- */
  // brett: { sortId: { 3: antall, 6: antall, 12: antall } }
  let brett = LAGER.les(NOKKEL_BRETT, {});
  let igjen = igjenPerSort();
  let kunde = null;
  let forrigeCeller = new Set();

  const pluggerFor = (id) => STORRELSER.reduce((sum, n) => sum + n * ((brett[id] && brett[id][n]) || 0), 0);

  function rydd() {
    for (const id of Object.keys(brett)) {
      if (!sortMedId(id) || pluggerFor(id) > igjen[id]) { delete brett[id]; continue; }
      for (const n of STORRELSER) if (!brett[id][n]) delete brett[id][n];
      if (!Object.keys(brett[id]).length) delete brett[id];
    }
  }
  rydd();

  function lagre() { LAGER.skriv(NOKKEL_BRETT, brett); }

  function totaler() {
    let plugger = 0, pakkesum = 0;
    for (const [id, pk] of Object.entries(brett)) {
      for (const [n, antall] of Object.entries(pk)) {
        plugger += Number(n) * antall;
        pakkesum += pakke(Number(n)).pris * antall;
      }
    }
    const liste = plugger * PLUGGPRIS;
    const frakt = plugger ? FRAKT : 0;
    return { plugger, liste, rabatt: liste - pakkesum, frakt, total: pakkesum + frakt, sorter: Object.keys(brett).length };
  }

  const pluggTekst = (n) => `${tall(n)} ${n === 1 ? 'plugg' : 'plugger'}`;
  const sortTekst = (n) => `${n} ${n === 1 ? 'sort' : 'sorter'}`;

  /* ---------- sortlista (bygges én gang, oppdateres etterpå) ---------- */
  function byggSortliste() {
    $('sortliste').innerHTML = Object.entries(SERIER).map(([serie, beskrivelse]) => `
      <section class="serie-blokk" aria-labelledby="s-${serie.replace(/\s+/g, '')}">
        <header><h2 id="s-${serie.replace(/\s+/g, '')}">${serie}</h2><p>${beskrivelse}</p></header>
        <ul class="sorter">
          ${SLIPP.sorter.filter((s) => s.serie === serie).map((s) => `
          <li class="sort" data-sort="${s.id}">
            <div class="hode-celle"><img src="${bilde(s.id)}" alt="Blomsterhode av ${s.serie} ${s.navn}" width="96" height="96" loading="lazy"></div>
            <div class="sort-info">
              <h3>${s.navn}</h3>
              <p class="farge"><i style="background:${s.hex}" aria-hidden="true"></i>${s.farge[0].toUpperCase() + s.farge.slice(1)}</p>
              <div class="beholdning">
                <div class="maler" aria-hidden="true"><span class="din"></span><span class="ledig"></span></div>
                <p class="mono b-tekst"></p>
              </div>
            </div>
            <div class="pakkevalg" role="group" aria-label="Legg til pakke med ${s.navn}">
              ${PAKKER.map((p) => `
              <button class="pakke" type="button" data-legg="${s.id}" data-n="${p.n}" data-fokus="legg-${s.id}-${p.n}"
                aria-label="Legg til ${p.n} plugger ${s.navn}, ${kr(p.pris)}${p.rabatt ? `, ${p.rabatt} prosent rabatt` : ''}">
                <b>+${p.n}</b><small>${kr(p.pris)}${p.rabatt ? ` <em>−${p.rabatt}%</em>` : ''}</small>
              </button>`).join('')}
            </div>
            <div class="valgt"></div>
          </li>`).join('')}
        </ul>
      </section>`).join('');
  }

  function oppdaterSortliste() {
    for (const s of SLIPP.sorter) {
      const kort = document.querySelector(`.sort[data-sort="${s.id}"]`);
      const din = pluggerFor(s.id);
      const ledig = igjen[s.id] - din;
      kort.querySelector('.din').style.width = (din / s.antall) * 100 + '%';
      kort.querySelector('.ledig').style.width = (ledig / s.antall) * 100 + '%';
      kort.querySelector('.b-tekst').textContent = (din ? `${tall(din)} i brettet · ` : '') +
        (ledig >= 3 ? `${tall(ledig)} av ${tall(s.antall)} igjen`
          : ledig ? `${ledig} igjen, for få til en pakke` : 'Ingen flere igjen');
      kort.querySelectorAll('.pakke').forEach((k) => { k.disabled = Number(k.dataset.n) > ledig; });
      const pk = brett[s.id] || {};
      kort.querySelector('.valgt').innerHTML = STORRELSER.filter((n) => pk[n]).map((n) => `
        <button class="brikke" type="button" data-fjern="${s.id}" data-n="${n}" data-fokus="fjern-${s.id}-${n}"
          aria-label="Fjern én pakke med ${n} ${s.navn}. Du har ${pk[n]}.">${pk[n]} × ${n} plugger <span aria-hidden="true">−</span></button>`).join('');
    }
  }

  /* ---------- brettet ---------- */
  function brettHTML(animer) {
    const celler = [];
    for (const s of SLIPP.sorter) {
      const pk = brett[s.id];
      if (!pk) continue;
      let k = 0;
      for (const n of [...STORRELSER].reverse()) {
        for (let i = 0; i < (pk[n] || 0) * n; i++) celler.push({ id: s.id, nokkel: `${s.id}-${k++}` });
      }
    }
    const MAKS = 360;
    const vises = celler.slice(0, MAKS);
    const kol = celler.length <= 36 ? 6 : celler.length <= 108 ? 12 : 18;
    const nye = new Set();
    let html = '';
    vises.forEach((c, i) => {
      const ny = animer && !forrigeCeller.has(c.nokkel);
      if (ny) nye.add(c.nokkel);
      const r = ((i * 47) % 60) - 30;
      html += `<div class="celle${ny ? ' ny' : ''}" style="--r:${r}deg;--d:${ny ? (nye.size % 12) * 35 : 0}ms"><img src="${bilde(c.id)}" alt=""></div>`;
    });
    if (!celler.length) for (let i = 0; i < 18; i++) html += '<div class="celle tom"></div>';
    if (animer) forrigeCeller = new Set(celler.map((c) => c.nokkel));
    const mer = celler.length > MAKS ? `<p class="mer-enn">Og ${pluggTekst(celler.length - MAKS)} til.</p>` : '';
    return `<div class="mitt-brett-ramme" aria-hidden="true"><div class="mitt-brett" style="--kol:${kol}">${html}</div></div>${mer}`;
  }

  function fargemiksHTML(t) {
    if (!t.plugger) return '';
    const deler = SLIPP.sorter.filter((s) => brett[s.id])
      .map((s) => `<span style="flex-grow:${pluggerFor(s.id)};background:${s.hex}" title="${s.navn}"></span>`).join('');
    return `<div class="fargemiks" aria-hidden="true">${deler}</div><p class="fargemiks-tekst">Fargeblandingen i brettet ditt</p>`;
  }

  function linjerHTML(medKnapper) {
    const rader = [];
    for (const s of SLIPP.sorter) {
      const pk = brett[s.id];
      if (!pk) continue;
      for (const n of STORRELSER) {
        if (!pk[n]) continue;
        const ledig = igjen[s.id] - pluggerFor(s.id);
        const knapper = medKnapper ? `
          <button class="mini" type="button" data-fjern="${s.id}" data-n="${n}" data-fokus="linje-fjern-${s.id}-${n}" aria-label="Én pakke færre med ${n} ${s.navn}">−</button>
          <button class="mini" type="button" data-legg="${s.id}" data-n="${n}" data-fokus="linje-legg-${s.id}-${n}" aria-label="Én pakke til med ${n} ${s.navn}"${n > ledig ? ' disabled' : ''}>+</button>` : '';
        rader.push(`<li>
          <img src="${bilde(s.id)}" alt="">
          <div class="tekst"><b>${s.navn}</b><span>${pk[n]} × ${n} plugger</span></div>
          <div class="hoyre">${kr(pakke(n).pris * pk[n])}${knapper}</div>
        </li>`);
      }
    }
    return rader.length ? `<ul class="linjer">${rader.join('')}</ul>` : '';
  }

  function summerHTML(t) {
    if (!t.plugger) return '';
    return `<dl class="summer">
      <dt>${pluggTekst(t.plugger)} à 75 kr</dt><dd>${kr(t.liste)}</dd>
      ${t.rabatt ? `<dt class="rabatt">Pakkerabatt</dt><dd class="rabatt">−${kr(t.rabatt)}</dd>` : ''}
      <dt>Frakt</dt><dd>${kr(t.frakt)}</dd>
      <dt class="total">Å betale nå</dt><dd class="total">${kr(t.total)}</dd>
    </dl>`;
  }

  /* ---------- tegn alt ---------- */
  function tegn(fallbackFokus) {
    const aktiv = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fokus : null;
    const t = totaler();
    oppdaterSortliste();
    $('brett-teller').textContent = t.plugger ? `${pluggTekst(t.plugger)} · ${sortTekst(t.sorter)}` : 'Tomt';
    $('panel-innhold').innerHTML = brettHTML(true) +
      (t.plugger ? '' : '<p class="tom-tekst">Brettet er tomt. Velg en sort og trykk på en pakke, så fylles cellene.</p>') +
      fargemiksHTML(t) + summerHTML(t);
    $('panel-linjer').innerHTML = t.plugger ? '<h3 class="mono linjer-tittel">Endre brettet</h3>' + linjerHTML(true) : '';
    $('til-levering').disabled = !t.plugger;
    $('tom-brett').hidden = !t.plugger;
    const hoder = SLIPP.sorter.filter((s) => brett[s.id]).slice(-3)
      .map((s, i) => `<img src="${bilde(s.id)}" alt="" style="z-index:${i}">`).join('');
    $('mobilbar-sum').innerHTML = t.plugger
      ? `<span class="mini-hoder" aria-hidden="true">${hoder}</span><span class="mb-tekst"><b>${kr(t.total)}</b><small>${pluggTekst(t.plugger)}, med frakt</small></span>`
      : '<span class="mb-tekst"><b>Brettet er tomt</b><small>Velg sorter og pakker</small></span>';
    $('mobilbar-videre').disabled = !t.plugger;

    const mal = (aktiv && document.querySelector(`[data-fokus="${aktiv}"]:not([disabled])`)) ||
      (fallbackFokus && document.querySelector(`[data-fokus="${fallbackFokus}"]:not([disabled])`));
    if (aktiv && mal && mal !== document.activeElement) mal.focus();
    else if (aktiv && !mal) $('brett-tittel').focus();
  }

  function meld(tekst) {
    const m = $('melding');
    m.textContent = '';
    requestAnimationFrame(() => { m.textContent = tekst; });
  }

  function leggTil(id, n) {
    if (n > igjen[id] - pluggerFor(id)) return;
    brett[id] = brett[id] || {};
    brett[id][n] = (brett[id][n] || 0) + 1;
    lagre();
    tegn();
    meld(`La til ${n} ${sortMedId(id).navn}. ${pluggTekst(totaler().plugger)} i brettet.`);
  }

  function fjern(id, n) {
    if (!brett[id] || !brett[id][n]) return;
    brett[id][n] -= 1;
    rydd();
    lagre();
    tegn(`legg-${id}-${n}`);
    meld(`Fjernet ${n} ${sortMedId(id).navn}. ${pluggTekst(totaler().plugger)} i brettet.`);
  }

  document.addEventListener('click', (e) => {
    const legg = e.target.closest('[data-legg]');
    if (legg && !legg.disabled) return leggTil(legg.dataset.legg, Number(legg.dataset.n));
    const ut = e.target.closest('[data-fjern]');
    if (ut) return fjern(ut.dataset.fjern, Number(ut.dataset.n));
    const til = e.target.closest('[data-til]');
    if (til) return vis(til.dataset.til);
  });

  $('tom-brett').addEventListener('click', () => {
    brett = {};
    lagre();
    tegn();
    meld('Brettet er tømt.');
    $('brett-tittel').focus();
  });

  /* ---------- steg ---------- */
  const STEG = ['brett', 'levering', 'vipps', 'ferdig'];
  const FOKUS = { brett: 'sorter-tittel', levering: 'levering-tittel', vipps: 'vipps-tittel', ferdig: 'ferdig-tittel' };

  function vis(steg) {
    if (steg !== 'brett' && steg !== 'ferdig' && !totaler().plugger) steg = 'brett';
    STEG.forEach((s) => { $('steg-' + s).hidden = s !== steg; });
    const nr = STEG.indexOf(steg);
    document.querySelectorAll('#stegliste li').forEach((li, i) => {
      if (i === nr) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.classList.toggle('gjort', i < nr);
    });
    $('mobilbar').hidden = steg !== 'brett';
    document.body.classList.toggle('har-mobilbar', steg === 'brett');
    document.querySelector('.bestill-hode').classList.toggle('kompakt', steg !== 'brett');
    if (steg === 'levering') tegnOppsummering();
    if (steg === 'vipps') tegnVipps();
    window.scrollTo(0, 0);
    const f = $(FOKUS[steg]);
    if (f) f.focus({ preventScroll: true });
  }

  $('til-levering').addEventListener('click', () => vis('levering'));
  $('mobilbar-videre').addEventListener('click', () => vis('levering'));

  function tegnOppsummering() {
    const t = totaler();
    $('oppsum-teller').textContent = `${pluggTekst(t.plugger)} · ${sortTekst(t.sorter)}`;
    $('oppsummering').innerHTML = brettHTML(false) + fargemiksHTML(t) + linjerHTML(false) + summerHTML(t);
  }

  /* ---------- levering ---------- */
  const skjema = $('leveringsskjema');
  const REGLER = {
    navn: [(v) => v.length > 1, 'Skriv navnet ditt.'],
    epost: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Skriv en e-postadresse, for eksempel navn@eksempel.no.'],
    mobil: [(v) => /^(\+47)?\d{8}$/.test(v.replace(/\s/g, '')), 'Skriv et norsk mobilnummer med åtte siffer.'],
    adresse: [(v) => v.length > 2, 'Skriv gateadressen.'],
    postnr: [(v) => /^\d{4}$/.test(v), 'Postnummeret har fire siffer.'],
    sted: [(v) => v.length > 1, 'Skriv poststedet.'],
  };
  const FELT_ID = { navn: 'f-navn', epost: 'f-epost', mobil: 'f-mobil', adresse: 'f-adresse', postnr: 'f-postnr', sted: 'f-sted' };

  function sjekkFelt(navn) {
    const felt = skjema.elements[navn];
    const [ok, tekst] = REGLER[navn];
    const gyldig = ok(felt.value.trim());
    felt.setAttribute('aria-invalid', gyldig ? 'false' : 'true');
    $(FELT_ID[navn] + '-feil').textContent = gyldig ? '' : tekst;
    return gyldig;
  }
  Object.keys(REGLER).forEach((navn) => {
    skjema.elements[navn].addEventListener('blur', () => {
      if (skjema.elements[navn].value || skjema.elements[navn].getAttribute('aria-invalid') === 'true') sjekkFelt(navn);
    });
  });

  skjema.addEventListener('submit', (e) => {
    e.preventDefault();
    let forste = null;
    for (const navn of Object.keys(REGLER)) if (!sjekkFelt(navn) && !forste) forste = skjema.elements[navn];
    const mangler = [];
    for (const [navn, boks] of [['tid', 'a-tid'], ['sort', 'a-sort']]) {
      const ok = skjema.elements[navn].checked;
      $(boks).classList.toggle('ugyldig', !ok);
      if (!ok) { mangler.push(navn); if (!forste) forste = skjema.elements[navn]; }
    }
    $('avkrysning-feil').textContent = mangler.length ? 'Kryss av for begge før du går videre.' : '';
    if (forste) { forste.focus(); return; }
    const v = (n) => skjema.elements[n].value.trim();
    kunde = { navn: v('navn'), epost: v('epost'), mobil: v('mobil'), adresse: v('adresse'), postnr: v('postnr'), sted: v('sted') };
    vis('vipps');
  });
  skjema.addEventListener('change', (e) => {
    if (e.target.type === 'checkbox' && e.target.checked) e.target.closest('.avkrysning').classList.remove('ugyldig');
  });

  /* ---------- vipps ---------- */
  function tegnVipps() {
    if (!kunde) return vis('levering');
    const t = totaler();
    $('vipps-belop').textContent = kr(t.total);
    $('vipps-hva').textContent = `Forhåndsbestilling, slipp 01 Scoop. ${pluggTekst(t.plugger)}, frakt inkludert.`;
    $('vipps-mobil').textContent = `Mobil: ${kunde.mobil}`;
    const k = $('vipps-betal');
    k.disabled = false;
    k.textContent = `Betal ${kr(t.total)}`;
  }

  $('vipps-betal').addEventListener('click', () => {
    const k = $('vipps-betal');
    k.disabled = true;
    k.innerHTML = '<span class="snurr" aria-hidden="true"></span>Venter på Vipps …';
    setTimeout(fullfor, 1500);
  });

  function fullfor() {
    const t = totaler();
    const ordre = {
      nr: 'BK-' + String(Date.now()).slice(-5),
      dato: new Date().toISOString(),
      brett: JSON.parse(JSON.stringify(brett)),
      total: t.total,
      navn: kunde.navn,
    };
    const ordrer = LAGER.les(NOKKEL_ORDRER, []);
    ordrer.push(ordre);
    LAGER.skriv(NOKKEL_ORDRER, ordrer);
    tegnLapp(ordre, t);
    brett = {};
    lagre();
    igjen = igjenPerSort();
    forrigeCeller = new Set();
    const reise = $('reise').children;
    reise[0].className = 'gjort';
    reise[1].className = 'her';
    vis('ferdig');
  }

  function tegnLapp(ordre, t) {
    const fornavn = ordre.navn.split(/\s+/)[0].replace(/[<>&]/g, '');
    const linjer = SLIPP.sorter.filter((s) => brett[s.id])
      .map((s) => `<li><span>${s.navn} <small style="color:var(--blekk-2)">${s.serie}</small></span><span>${pluggTekst(pluggerFor(s.id))}</span></li>`).join('');
    const uker = ukerTilApril();
    $('lapp').innerHTML = `
      <p class="mono ordrenr">Slipp 01 · Scoop · ${ordre.nr}</p>
      <h2 id="ferdig-tittel" tabindex="-1">Takk, ${fornavn}. Pluggene er bestilt.</h2>
      <p>Fjola · Blom i vase har fått betalt og dyrker plantene videre. Alt i slippet sendes samme uke i april 2027.${uker ? ` Det er ca. ${uker} uker til april.` : ''} Uka er ikke satt ennå.</p>
      ${brettHTML(false)}
      <ul>${linjer}</ul>
      <p class="betalt"><span>Betalt med Vipps</span><span>${kr(t.total)}</span></p>
      <ol class="reise lys-reise mono" aria-label="Hvor bestillingen er nå">
        <li class="gjort"><b>${new Date(ordre.dato).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' })}</b>bestilt</li>
        <li class="her"><b>Vinter</b>vokser hos Fjola</li>
        <li><b>April 2027</b>sendes</li>
        <li><b>Etter frosten</b>plant ut</li>
      </ol>
      <p style="font-size:.92rem;color:var(--blekk-2);margin:0">Sortene er beskyttet. Du kan dyrke dem og plukke blomster, men ikke formere dem.</p>`;
  }

  $('nytt-brett').addEventListener('click', () => {
    const reise = $('reise').children;
    reise[0].className = 'her';
    reise[1].className = '';
    tegn();
    vis('brett');
  });

  $('nullstill').addEventListener('click', () => {
    LAGER.fjern(NOKKEL_BRETT);
    LAGER.fjern(NOKKEL_ORDRER);
    location.reload();
  });

  byggSortliste();
  tegn();
})();

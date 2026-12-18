(function () {
  'use strict';
  const { SLIPP, PAKKER, STADIER, sortMap } = BK;
  BK.leggInnRosett();

  const $ = (id) => document.getElementById(id);

  const state = {
    bed: BK.les(BK.NOKKEL_BED, {}),
    steg: 'bed',
    t: 3,
    oppsett: 'rader',
    gruppe: 'alle',
    kunde: null,
    ordre: null
  };

  /* ---------- hjelpere ---------- */
  function iBedet(id) { return BK.pluggerI(state.bed[id]); }
  function ledig(id) { return BK.igjen(id) - iBedet(id); }
  function lagre() { BK.skriv(BK.NOKKEL_BED, state.bed); }
  function si(tekst) { $('melding').textContent = ''; setTimeout(() => { $('melding').textContent = tekst; }, 30); }
  function pluggOrd(n) { return n === 1 ? '1 plugg' : BK.tall(n) + ' plugger'; }

  function leggTil(id, n, antall) {
    if (ledig(id) < n * (antall || 1)) return false;
    const l = state.bed[id] || (state.bed[id] = {});
    l[n] = (Number(l[n]) || 0) + (antall || 1);
    return true;
  }
  function fjern(id, n) {
    const l = state.bed[id];
    if (!l || !l[n]) return;
    l[n] -= 1;
    if (!l[n]) delete l[n];
    if (!BK.pluggerI(l)) delete state.bed[id];
  }

  /* ---------- forslag ---------- */
  const FORSLAG = [
    { navn: 'Lyst bed', tekst: 'Gult, hvitt og vanilje.', sorter: ['banana', 'focal-white', 'bonbon-french-vanilla'] },
    { navn: 'Rosa bed', tekst: 'Fra lys til sterk rosa.', sorter: ['candy', 'focal-popsicle', 'hoop-strawberry'] },
    { navn: 'Mørkt bed', tekst: 'Klar rød og mørk lilla.', sorter: ['raspberry-ripple', 'red-velvet', 'sweet-cherry'] }
  ];
  const seks = PAKKER.find((p) => p.n === 6);
  $('forslag').innerHTML = FORSLAG.map((f, i) =>
    '<article class="forslag-kort">'
    + '<div class="forslag-hoder" aria-hidden="true">' + f.sorter.map((id) => '<img src="' + BK.bilde(id) + '" alt="">').join('') + '</div>'
    + '<h3>' + f.navn + '</h3>'
    + '<p>' + f.tekst + ' ' + f.sorter.map((id) => sortMap[id].navn).join(', ') + '.</p>'
    + '<p class="mal">3 × 6 plugger · ' + BK.kr(seks.pris * 3) + '</p>'
    + '<button type="button" class="knapp knapp-strek knapp-liten" data-forslag="' + i + '" aria-label="Legg forslaget ' + f.navn + ' i bedet">Legg i bedet</button>'
    + '</article>').join('');

  $('forslag').addEventListener('click', (e) => {
    const b = e.target.closest('[data-forslag]');
    if (!b) return;
    const f = FORSLAG[Number(b.dataset.forslag)];
    const lagt = f.sorter.filter((id) => leggTil(id, 6));
    lagre(); oppdater();
    si(lagt.length
      ? 'La til ' + lagt.map((id) => '6 ' + sortMap[id].navn).join(', ') + '. ' + pluggOrd(BK.regnUt(state.bed).plugger) + ' i bedet.'
      : 'Det er ikke nok plugger igjen til dette forslaget.');
  });

  /* ---------- sortene ---------- */
  const serier = [...new Set(SLIPP.sorter.map((s) => s.serie))];
  $('sorter').innerHTML = serier.map((serie) =>
    '<section class="serie-blokk" data-serie="' + serie + '" aria-label="' + serie + '">'
    + '<h2 class="serie-navn">' + serie + ' <span>' + SLIPP.serier[serie] + '</span></h2>'
    + SLIPP.sorter.filter((s) => s.serie === serie).map((s) =>
      '<article class="sort" data-id="' + s.id + '" data-gruppe="' + s.gruppe + '" aria-labelledby="n-' + s.id + '">'
      + '<img class="sort-bilde" src="' + BK.bilde(s.id) + '" alt="Blomsterhode av ' + s.navn + ', ' + s.farge + '." width="380" height="380" loading="lazy">'
      + '<div class="sort-info">'
      + '<h3 id="n-' + s.id + '">' + s.navn + '</h3>'
      + '<p class="sort-meta">' + s.serie + ' · ' + s.farge + '</p>'
      + '<div class="meter" aria-hidden="true"><i class="meter-bestilt"></i><i class="meter-ditt"></i></div>'
      + '<p class="mal sort-igjen"></p>'
      + '</div>'
      + '<div class="sort-pakker" role="group" aria-label="Legg ' + s.navn + ' i bedet">'
      + PAKKER.map((p) =>
        '<button type="button" class="pakke" data-n="' + p.n + '" aria-label="Legg til ' + p.n + ' ' + s.navn + ', ' + BK.kr(p.pris) + (p.rabatt ? ', ' + p.rabatt + ' prosent rabatt' : '') + '">'
        + '<span class="pakke-pluss">+' + p.n + '</span><span class="pakke-pris">' + BK.kr(p.pris) + '</span>'
        + (p.rabatt ? '<span class="pakke-rabatt">−' + p.rabatt + ' %</span>' : '')
        + '</button>').join('')
      + '</div>'
      + '<div class="sort-ditt"></div>'
      + '</article>').join('')
    + '</section>').join('');

  $('sorter').addEventListener('click', (e) => {
    const kort = e.target.closest('.sort');
    if (!kort) return;
    const id = kort.dataset.id;
    const s = sortMap[id];
    const pluss = e.target.closest('.pakke');
    const minus = e.target.closest('[data-fjern]');
    if (pluss) {
      const n = Number(pluss.dataset.n);
      if (!leggTil(id, n)) return;
      lagre(); oppdater();
      si('La til ' + n + ' ' + s.navn + '. ' + pluggOrd(BK.regnUt(state.bed).plugger) + ' i bedet.');
    } else if (minus) {
      const n = Number(minus.dataset.fjern);
      fjern(id, n);
      lagre(); oppdater();
      const neste = kort.querySelector('[data-fjern="' + n + '"]') || kort.querySelector('[data-fjern]') || kort.querySelector('.pakke:not([disabled])');
      if (neste) neste.focus();
      si('Tok ut ' + n + ' ' + s.navn + '. ' + pluggOrd(BK.regnUt(state.bed).plugger) + ' i bedet.');
    }
  });

  function oppdaterKort() {
    const lasst = state.steg !== 'bed';
    document.querySelectorAll('.sort').forEach((kort) => {
      const id = kort.dataset.id;
      const s = sortMap[id];
      const bestilt = BK.bestilt(id);
      const ditt = iBedet(id);
      const rest = ledig(id);
      kort.querySelector('.meter-bestilt').style.width = (bestilt / s.antall * 100) + '%';
      const md = kort.querySelector('.meter-ditt');
      md.style.left = (bestilt / s.antall * 100) + '%';
      md.style.width = (ditt / s.antall * 100) + '%';
      kort.querySelector('.sort-igjen').textContent = BK.tall(s.antall) + ' i slippet'
        + (bestilt ? ' · ' + BK.tall(bestilt) + ' bestilt' : '')
        + (ditt ? ' · ' + BK.tall(ditt) + ' i bedet ditt' : '')
        + ' · ' + BK.tall(rest) + ' igjen';
      kort.classList.toggle('valgt', ditt > 0);
      kort.classList.toggle('tomt', rest < 3 && !ditt);
      kort.querySelectorAll('.pakke').forEach((b) => { b.disabled = lasst || rest < Number(b.dataset.n); });
      const l = state.bed[id] || {};
      kort.querySelector('.sort-ditt').innerHTML = PAKKER.filter((p) => l[p.n]).map((p) =>
        '<button type="button" class="brikke" data-fjern="' + p.n + '" aria-label="Ta ut en pakke med ' + p.n + ' ' + s.navn + '"'
        + (lasst ? ' disabled' : '') + '>'
        + (l[p.n] > 1 ? l[p.n] + ' × ' : '') + p.n + ' plugger <span aria-hidden="true">×</span></button>').join('');
    });
    document.querySelectorAll('[data-forslag]').forEach((b) => {
      const f = FORSLAG[Number(b.dataset.forslag)];
      b.disabled = lasst || !f.sorter.some((id) => ledig(id) >= 6);
    });
  }

  /* ---------- filter ---------- */
  $('filter').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.gruppe = b.dataset.gruppe;
    $('filter').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('.sort').forEach((k) => { k.hidden = state.gruppe !== 'alle' && k.dataset.gruppe !== state.gruppe; });
    document.querySelectorAll('.serie-blokk').forEach((blokk) => { blokk.hidden = !blokk.querySelector('.sort:not([hidden])'); });
  });

  /* ---------- bedet ---------- */
  $('stadier').insertAdjacentHTML('beforeend', STADIER.map((s) =>
    '<label><input type="radio" name="stadium" value="' + s.t + '"' + (s.t === state.t ? ' checked' : '') + '><span>' + s.kort + '</span></label>').join(''));
  $('stadier').addEventListener('change', (e) => { state.t = Number(e.target.value); visStadium(); });
  $('oppsett').addEventListener('change', (e) => { state.oppsett = e.target.value; tegnBedet(); });

  function visStadium() {
    $('bed').style.setProperty('--t', state.t);
    const s = STADIER[state.t];
    $('bed-stadium').textContent = s.kort + ': ' + s.tekst;
    document.querySelectorAll('#stadier input').forEach((i) => { i.checked = Number(i.value) === state.t; });
  }

  function bedSomVises() { return state.ordre ? state.ordre.bed : state.bed; }

  function tegnBedet() {
    const bed = bedSomVises();
    let ids = BK.pluggliste(bed);
    if (state.oppsett === 'blandet') ids = BK.stokk(ids, 5);
    const n = ids.length;
    const kol = n <= 18 ? 6 : n <= 48 ? 8 : n <= 108 ? 12 : Math.ceil(Math.sqrt(n * 1.5));
    const plasser = Math.max(kol * 2, Math.ceil(n / kol) * kol);
    const storrelse = kol <= 6 ? 1.35 : kol <= 8 ? 1.45 : 1.55;
    BK.tegnBed($('bed'), ids, { kol, tomme: plasser - n, storrelse, frø: 3 });

    const sorter = SLIPP.sorter.filter((s) => BK.pluggerI(bed[s.id]));
    $('bed').setAttribute('aria-label', n
      ? 'Bedet ditt sett ovenfra: ' + sorter.map((s) => BK.pluggerI(bed[s.id]) + ' ' + s.navn).join(', ') + '. ' + pluggOrd(n) + '.'
      : 'Bedet ditt er tomt.');
    $('bed-forklaring').innerHTML = sorter.map((s) =>
      '<li><img src="' + BK.bilde(s.id) + '" alt="">' + s.navn + ' <span>' + BK.pluggerI(bed[s.id]) + '</span></li>').join('');
    $('bed-tomt').hidden = n > 0;
    $('bedpanel').classList.toggle('er-tom', !n);
    $('bed-tall').textContent = n ? pluggOrd(n) + ' · ' + sorter.length + (sorter.length === 1 ? ' sort' : ' sorter') : 'Tomt';
  }

  function oppdaterRegning() {
    const r = BK.regnUt(bedSomVises());
    $('r-plugger').textContent = BK.tall(r.plugger);
    $('r-brutto').textContent = BK.kr(r.brutto);
    $('r-rabatt').textContent = r.rabatt ? '−' + BK.kr(r.rabatt) : '0 kr';
    $('r-frakt').textContent = BK.kr(r.frakt);
    $('r-total').textContent = BK.kr(r.total);
    $('til-levering').disabled = !r.plugger;
    $('tom-bed').hidden = !r.plugger || state.steg !== 'bed';
    $('bunnlinje-plugger').textContent = pluggOrd(r.plugger);
    $('bunnlinje-total').textContent = BK.kr(r.total);
    const siste = [...new Set(BK.pluggliste(state.bed))].slice(-5);
    $('bunnlinje-hoder').innerHTML = siste.map((id) => '<img src="' + BK.bilde(id) + '" alt="">').join('');
    return r;
  }

  function oppdater() {
    tegnBedet();
    oppdaterKort();
    oppdaterRegning();
    visBunnlinje();
  }

  $('tom-bed').addEventListener('click', () => {
    state.bed = {}; lagre(); oppdater();
    si('Bedet er tømt.');
    $('t-bed').focus();
  });

  /* ---------- bunnlinje på mobil ---------- */
  let panelSynlig = true;
  new IntersectionObserver((inn) => { panelSynlig = inn[0].isIntersecting; visBunnlinje(); }, { threshold: 0.08 })
    .observe($('bedpanel'));
  function visBunnlinje() {
    $('bunnlinje').hidden = panelSynlig || state.steg !== 'bed' || !BK.regnUt(state.bed).plugger;
  }

  /* ---------- steg ---------- */
  const STEG = ['bed', 'levering', 'vipps', 'ferdig'];
  function gaTil(steg, forste) {
    state.steg = steg;
    STEG.forEach((s) => { $('steg-' + s).hidden = s !== steg; });
    const i = STEG.indexOf(steg);
    document.querySelectorAll('#stegliste li').forEach((li, k) => {
      li.classList.toggle('gjort', k < i);
      if (k === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('til-levering').hidden = steg !== 'bed';
    document.body.dataset.steg = steg;
    $('bed-tittel').textContent = steg === 'ferdig' ? 'Bedet du har bestilt' : 'Bedet ditt';
    if (steg === 'vipps') {
      const r = BK.regnUt(state.bed);
      $('vipps-belop').textContent = BK.kr(r.total);
      $('vipps-hva').textContent = pluggOrd(r.plugger) + ' Scoop, sendes april 2027';
      $('vipps-mobil').textContent = 'Til mobil ' + state.kunde.mobil.replace(/(\d{3})(\d{2})(\d{3})/, '$1 $2 $3');
    }
    oppdater();
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!forste) $('t-' + steg).focus({ preventScroll: true });
  }

  $('til-levering').addEventListener('click', () => { if (BK.regnUt(state.bed).plugger) gaTil('levering'); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-til]');
    if (b) gaTil(b.dataset.til);
  });

  /* Levering */
  const FELT = [
    { id: 'f-navn', navn: 'navn', sjekk: (v) => v.length > 1, feil: 'Skriv navnet ditt.' },
    { id: 'f-adresse', navn: 'adresse', sjekk: (v) => v.length > 2, feil: 'Skriv adressen.' },
    { id: 'f-postnr', navn: 'postnr', sjekk: (v) => /^\d{4}$/.test(v), feil: 'Postnummeret har fire siffer.' },
    { id: 'f-sted', navn: 'sted', sjekk: (v) => v.length > 1, feil: 'Skriv poststedet.' },
    { id: 'f-mobil', navn: 'mobil', sjekk: (v) => /^\d{8}$/.test(v.replace(/[\s+]/g, '').replace(/^47(?=\d{8}$)/, '')), feil: 'Mobilnummeret har åtte siffer.' },
    { id: 'f-epost', navn: 'epost', sjekk: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), feil: 'Sjekk e-postadressen.' }
  ];
  $('skjema').addEventListener('submit', (e) => {
    e.preventDefault();
    const feil = [];
    const kunde = {};
    FELT.forEach((f) => {
      const el = $(f.id);
      const v = el.value.trim();
      const ok = f.sjekk(v);
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok) feil.push(f);
      kunde[f.navn] = v;
    });
    if (feil.length) {
      $('skjema-feil').hidden = false;
      $('skjema-feil').textContent = feil.map((f) => f.feil).join(' ');
      $(feil[0].id).focus();
      return;
    }
    $('skjema-feil').hidden = true;
    kunde.mobil = kunde.mobil.replace(/[\s+]/g, '').replace(/^47(?=\d{8}$)/, '');
    state.kunde = kunde;
    gaTil('vipps');
  });

  /* Vipps: godkjent i prototypen. */
  $('vipps-betal').addEventListener('click', () => {
    const r = BK.regnUt(state.bed);
    if (!r.plugger) { gaTil('bed'); return; }
    /* Sjekk antallet en gang til, i tilfelle en annen fane har bestilt i mellomtiden. */
    const forMange = SLIPP.sorter.find((s) => iBedet(s.id) > BK.igjen(s.id));
    if (forMange) { si('Det er ikke nok ' + forMange.navn + ' igjen. Endre bedet.'); gaTil('bed'); return; }
    const nr = 'SK-' + String(Math.floor(10000 + Math.random() * 90000));
    const bestilt = BK.les(BK.NOKKEL_BESTILT, {});
    SLIPP.sorter.forEach((s) => { const n = iBedet(s.id); if (n) bestilt[s.id] = (Number(bestilt[s.id]) || 0) + n; });
    BK.skriv(BK.NOKKEL_BESTILT, bestilt);
    state.ordre = { nr, bed: state.bed, regning: r, kunde: state.kunde };
    BK.skriv(BK.NOKKEL_ORDRE, { nr, bed: state.bed, total: r.total });
    state.bed = {}; lagre();

    $('ordrenr').textContent = 'Bestilling ' + nr;
    $('ferdig-ingress').textContent = 'Takk, ' + state.kunde.navn.split(' ')[0] + '. Du har tatt ' + pluggOrd(r.plugger)
      + ' i Fjolas slipp og betalt ' + BK.kr(r.total) + '. Pluggene sendes til ' + state.kunde.adresse + ', '
      + state.kunde.postnr + ' ' + state.kunde.sted + '.';
    $('kvittering').innerHTML = '<h2 class="mal">Kvittering</h2><ul>'
      + r.linjer.map((l) => '<li><span>' + (l.antall > 1 ? l.antall + ' × ' : '') + l.pakke.n + ' ' + l.sort.navn + '</span><span>' + BK.kr(l.pakke.pris * l.antall) + '</span></li>').join('')
      + (r.rabatt ? '<li class="kvittering-rabatt"><span>Herav rabatt på 6- og 12-pakker</span><span>' + BK.kr(r.rabatt) + '</span></li>' : '')
      + '<li><span>Frakt</span><span>' + BK.kr(r.frakt) + '</span></li>'
      + '<li class="kvittering-sum"><span>Betalt med Vipps til Fjola · Blom i vase</span><span>' + BK.kr(r.total) + '</span></li></ul>';
    state.t = 0; visStadium();
    gaTil('ferdig');
  });

  $('nytt-bed').addEventListener('click', () => {
    state.ordre = null; state.t = 3; visStadium();
    gaTil('bed');
  });

  $('nullstill').addEventListener('click', () => {
    [BK.NOKKEL_BED, BK.NOKKEL_BESTILT, BK.NOKKEL_ORDRE].forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* ingenting å fjerne */ } });
    location.reload();
  });

  /* Bedet kan ha flere plugger enn det som er igjen hvis noe er bestilt i en annen fane. */
  SLIPP.sorter.forEach((s) => {
    while (iBedet(s.id) > BK.igjen(s.id)) {
      const l = state.bed[s.id];
      const p = PAKKER.slice().reverse().find((x) => l[x.n]);
      fjern(s.id, p.n);
    }
  });
  lagre();
  visStadium();
  gaTil('bed', true);
})();

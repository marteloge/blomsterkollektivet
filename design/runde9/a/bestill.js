(() => {
  const KURV = 'bk9a-kurv';
  const STEG = ['velg', 'levering', 'vipps', 'takk'];
  const PAKKER = SLIPP.pakker.map((p) => p.n);
  const $ = (sel, rot = document) => rot.querySelector(sel);
  const $$ = (sel, rot = document) => [...rot.querySelectorAll(sel)];

  let solgt = BK.solgt();
  let kurv = lesKurv();
  let kunde = null;
  let forrigeCeller = new Set();

  // Kurven: { sortId: [{ n: 6, k: 'unik' }, …] }. Ugyldige data fra localStorage tas ikke med.
  function lesKurv() {
    const ra = BK.les(KURV, {});
    const ren = {};
    for (const s of SLIPP.sorter) {
      const pakker = Array.isArray(ra[s.id]) ? ra[s.id].filter((p) => p && PAKKER.includes(p.n)) : [];
      let plass = BK.ledige(s.id, solgt);
      const ok = pakker.filter((p) => (plass -= p.n) >= 0).map((p) => ({ n: p.n, k: String(p.k || Math.random()) }));
      if (ok.length) ren[s.id] = ok;
    }
    return ren;
  }
  const lagre = () => BK.skriv(KURV, kurv);
  const pakkePris = (n) => SLIPP.pakker.find((p) => p.n === n).pris;
  const iKurv = (id, k = kurv) => (k[id] || []).reduce((sum, p) => sum + p.n, 0);
  const igjen = (id) => BK.ledige(id, solgt) - iKurv(id);

  function regn(k = kurv) {
    const linjer = [];
    let plugger = 0;
    let pakkesum = 0;
    for (const s of SLIPP.sorter) {
      const pakker = k[s.id];
      if (!pakker || !pakker.length) continue;
      const n = iKurv(s.id, k);
      const kr = pakker.reduce((sum, p) => sum + pakkePris(p.n), 0);
      plugger += n;
      pakkesum += kr;
      linjer.push({ s, pakker, n, kr });
    }
    const ordinaer = plugger * SLIPP.prisPerPlugg;
    const frakt = plugger ? SLIPP.frakt : 0;
    return { linjer, plugger, ordinaer, rabatt: ordinaer - pakkesum, frakt, total: pakkesum + frakt };
  }

  // Stabil «tilfeldig» vinkel per plugg, så brettet ikke rister når det tegnes på nytt.
  const hash = (t) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

  // ---------- Sortene ----------

  const ruteKolonner = { 3: 3, 6: 3, 12: 6 };
  const kort = (s) => `
    <article class="sort" id="sort-${s.id}" aria-labelledby="navn-${s.id}">
      <div class="sort-bilde"><img src="${BK.bilde(s.id)}" alt="Blomsterhode av ${s.navn}, ${s.farge}" width="200" height="200" loading="lazy"></div>
      <div class="sort-tekst">
        <h3 id="navn-${s.id}">${s.navn}</h3>
        <span class="farge"><i style="background:${BK.etikett(s)}"></i>${s.farge}</span>
        <div class="maaler-rad">
          <div class="maaler" aria-hidden="true"><span class="din"></span><span class="ledig"></span></div>
          <span class="mono" data-igjen></span>
        </div>
      </div>
      <div class="pakker" role="group" aria-label="Legg til pakke med ${s.navn}">
        ${SLIPP.pakker
          .map(
            (p) => `<button type="button" class="pakke" data-legg="${s.id}" data-n="${p.n}" style="--k:${ruteKolonner[p.n]}">
              <span class="ruter" aria-hidden="true">${'<i></i>'.repeat(p.n)}</span>
              <b>${p.n} plugger</b>
              <small>${BK.kr(p.pris)}${p.rabatt ? ` · <em>${p.rabatt.replace(' rabatt', '')} av</em>` : ''}</small>
            </button>`,
          )
          .join('')}
      </div>
      <ul class="valgt" aria-label="Valgte pakker med ${s.navn}"></ul>
    </article>`;

  $('[data-serier]').innerHTML = SLIPP.serier
    .map((se, i) => {
      const sorter = SLIPP.sorter.filter((s) => s.serie === se.navn);
      return `<section class="serie" aria-labelledby="serie-${i}">
        <div class="serie-hode"><h2 id="serie-${i}">${se.navn}</h2><p>${se.om}</p></div>
        ${sorter.map(kort).join('')}
      </section>`;
    })
    .join('');

  function oppdaterSort(s) {
    const el = document.getElementById(`sort-${s.id}`);
    const ledige = BK.ledige(s.id, solgt);
    const mine = iKurv(s.id);
    const rest = ledige - mine;
    $('.din', el).style.width = `${(mine / s.antall) * 100}%`;
    $('.ledig', el).style.width = `${(rest / s.antall) * 100}%`;
    $('[data-igjen]', el).textContent =
      ledige === 0
        ? 'Tom i dette slippet'
        : mine
          ? `${BK.tall(mine)} i brettet ditt · ${BK.tall(rest)} av ${BK.tall(s.antall)} ledige`
          : `${BK.tall(rest)} av ${BK.tall(s.antall)} ledige`;
    $$('.pakke', el).forEach((b) => {
      const n = Number(b.dataset.n);
      const for_lite = n > rest;
      b.setAttribute('aria-disabled', String(for_lite));
      b.setAttribute(
        'aria-label',
        for_lite
          ? `${n} plugger ${s.navn}: bare ${rest} ledige`
          : `Legg til ${n} plugger ${s.navn}, ${BK.kr(pakkePris(n))}`,
      );
    });
    const valgt = $('.valgt', el);
    const pakker = kurv[s.id] || [];
    const bedre = billigst(mine);
    const spar = pakker.reduce((sum, p) => sum + pakkePris(p.n), 0) - bedre.reduce((sum, n) => sum + pakkePris(n), 0);
    valgt.innerHTML =
      pakker
        .map(
          (p, i) =>
            `<li><button type="button" data-fjern="${s.id}" data-i="${i}" aria-label="Fjern pakken med ${p.n} plugger ${s.navn}">${p.n} plugger <span aria-hidden="true">×</span></button></li>`,
        )
        .join('') +
      (spar > 0
        ? `<li><button type="button" class="samle" data-samle="${s.id}">${bedre.length > 1 ? `Bytt til pakker på ${bedre.join(' + ')}` : `Bytt til én pakke på ${bedre[0]}`} og spar ${BK.kr(spar)}</button></li>`
        : '');
  }

  // Samme antall plugger i færrest og størst mulige pakker. Alle antall er delelige med 3,
  // og større pakker er alltid billigere per plugg, så grådig fordeling er billigst.
  function billigst(n) {
    const ut = [];
    for (const str of [12, 6, 3]) while (n >= str) (ut.push(str), (n -= str));
    return ut;
  }

  // ---------- Brettet og summen ----------

  function tegnBrett(brett, k, ny) {
    const celler = [];
    for (const s of SLIPP.sorter) {
      for (const p of k[s.id] || []) {
        for (let j = 0; j < p.n; j++) {
          const nokkel = `${p.k}:${j}`;
          const h = hash(nokkel);
          const erNy = ny && !forrigeCeller.has(nokkel);
          celler.push(
            `<div class="celle${erNy ? ' ny' : ''}" data-k="${nokkel}" style="--r:${(h % 40) - 20}deg;--s:${(0.85 + ((h >>> 4) % 20) / 100).toFixed(2)};--d:${erNy ? j * 35 : 0}ms">` +
              `<i class="spire"></i><i class="tag" style="background:${BK.etikett(s)}"></i>` +
              `<i class="hode" style="background-image:url(${BK.bilde(s.id)})"></i></div>`,
          );
        }
      }
    }
    const fyll = Math.max(24, Math.ceil(celler.length / 12) * 12) - celler.length;
    brett.innerHTML = celler.join('') + '<div class="celle"></div>'.repeat(fyll);
  }

  function sumHtml(r) {
    if (!r.plugger) return '';
    return `<ul class="linjer">${r.linjer
      .map(
        (l) => `<li><i style="background:${BK.etikett(l.s)}"></i>
          <span>${l.s.navn}<small>${l.pakker.length > 1 ? `${l.pakker.map((p) => p.n).join(' + ')} = ` : ''}${l.n} plugger</small></span>
          <span class="kr">${BK.kr(l.kr)}</span></li>`,
      )
      .join('')}</ul>
      <dl class="sum">
        <dt>${BK.tall(r.plugger)} plugger à 75 kr</dt><dd>${BK.kr(r.ordinaer)}</dd>
        <dt>Pakkerabatt</dt><dd class="rabatt">${r.rabatt ? `−${BK.kr(r.rabatt)}` : '0 kr'}</dd>
        <dt>Frakt</dt><dd>${BK.kr(r.frakt)}</dd>
        <dt class="total">Totalt</dt><dd class="total">${BK.kr(r.total)}</dd>
      </dl>`;
  }

  const live = document.createElement('p');
  live.className = 'skjult';
  live.setAttribute('aria-live', 'polite');
  document.body.append(live);

  function oppdater(melding) {
    const r = regn();
    SLIPP.sorter.forEach(oppdaterSort);
    const brett = $('[data-mitt]');
    tegnBrett(brett, kurv, true);
    forrigeCeller = new Set($$('[data-k]', brett).map((c) => c.dataset.k));
    $('[data-tom]').hidden = r.plugger > 0;
    $('[data-oppsummering]').innerHTML = sumHtml(r);
    $('[data-videre]').disabled = !r.plugger;
    $('[data-bunn-sum]').textContent = BK.kr(r.total);
    $('[data-bunn-antall]').textContent = `${BK.tall(r.plugger)} plugger + frakt`;
    tegnBunnBrett(r);
    visBunnlinje();
    if (melding) live.textContent = `${melding} Nå ${r.plugger} plugger, ${BK.kr(r.total)} med frakt.`;
    lagre();
  }

  // Mobil: et lite bilde av brettet i bunnlinja, så du ser det fylles mens du velger.
  let forrigeAntall = 0;
  function tegnBunnBrett(r) {
    const farger = r.linjer.flatMap((l) => Array(l.n).fill(BK.etikett(l.s))).slice(0, 36);
    const plasser = Math.max(12, Math.ceil(farger.length / 12) * 12);
    $('[data-bunn-brett]').innerHTML = Array.from({ length: plasser }, (_, i) =>
      i < farger.length ? `<i${i >= forrigeAntall ? ' class="ny"' : ''} style="background:${farger[i]}"></i>` : '<i></i>',
    ).join('');
    forrigeAntall = farger.length;
  }

  let brettSynlig = false;
  function visBunnlinje() {
    $('[data-bunnlinje]').hidden = !regn().plugger || aktivt !== 'velg' || brettSynlig;
  }
  new IntersectionObserver(([inn]) => {
    brettSynlig = inn.isIntersecting;
    visBunnlinje();
  }).observe($('#brett'));

  // ---------- Hendelser i steg 1 ----------

  $('[data-serier]').addEventListener('click', (e) => {
    const legg = e.target.closest('[data-legg]');
    if (legg) {
      const id = legg.dataset.legg;
      const n = Number(legg.dataset.n);
      if (n > igjen(id)) {
        live.textContent = `Det er bare ${igjen(id)} ledige plugger av ${BK.sort(id).navn}.`;
        return;
      }
      (kurv[id] ||= []).push({ n, k: `${id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` });
      oppdater(`La til ${n} plugger ${BK.sort(id).navn}.`);
      return;
    }
    const fjern = e.target.closest('[data-fjern]');
    if (fjern) {
      const id = fjern.dataset.fjern;
      const [p] = kurv[id].splice(Number(fjern.dataset.i), 1);
      if (!kurv[id].length) delete kurv[id];
      oppdater(`Fjernet ${p.n} plugger ${BK.sort(id).navn}.`);
      // Fokus til neste fjern-knapp i samme sort, ellers til første pakke-knapp.
      const sort = document.getElementById(`sort-${id}`);
      ($('[data-fjern]', sort) || $('.pakke', sort)).focus();
      return;
    }
    const samle = e.target.closest('[data-samle]');
    if (samle) {
      const id = samle.dataset.samle;
      const gamle = kurv[id];
      kurv[id] = billigst(iKurv(id)).map((n, i) => ({ n, k: gamle[i] ? gamle[i].k : `${id}-${Date.now()}-${i}` }));
      oppdater(`Byttet til ${kurv[id].map((p) => p.n).join(' + ')} plugger ${BK.sort(id).navn}.`);
      $(`#sort-${id} [data-fjern]`).focus();
    }
  });

  $$('.vis').forEach((gruppe) =>
    gruppe.addEventListener('click', (e) => {
      const b = e.target.closest('[data-vis]');
      if (!b) return;
      $$('button', gruppe).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const brett = $('.brett', gruppe.closest('.mitt'));
      brett.dataset.vis = b.dataset.vis;
      const kopi = $('[data-mitt-kopi]');
      if (brett.matches('[data-mitt]')) kopi.dataset.vis = b.dataset.vis;
    }),
  );

  // ---------- Steg ----------

  let aktivt = 'velg';
  function gaaTil(steg) {
    aktivt = steg;
    const nr = STEG.indexOf(steg);
    $$('[data-side]').forEach((s) => (s.hidden = s.dataset.side !== steg));
    $$('.steg-nav li').forEach((li, i) => {
      if (i === nr) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      li.classList.toggle('ferdig', i < nr);
    });
    visBunnlinje();
    window.scrollTo({ top: 0, behavior: 'instant' });
    $(`[data-side="${steg}"] h1`).focus({ preventScroll: true });
  }

  $('[data-videre]').addEventListener('click', () => {
    if (!regn().plugger) return;
    const kopi = $('[data-mitt-kopi]');
    tegnBrett(kopi, kurv, false);
    $('[data-oppsummering-kopi]').innerHTML = sumHtml(regn());
    $('[data-melding]').textContent = '';
    gaaTil('levering');
  });

  $$('[data-tilbake]').forEach((b) => b.addEventListener('click', () => gaaTil(b.dataset.tilbake)));

  const skjema = $('[data-skjema]');
  skjema.addEventListener('submit', (e) => {
    e.preventDefault();
    const ugyldige = $$('input', skjema).filter((i) => !i.checkValidity());
    if (ugyldige.length) {
      const navn = ugyldige.map((i) => (i.type === 'checkbox' ? 'bekreftelsen om beskyttede sorter' : $(`label[for="${i.id}"]`).textContent.toLowerCase().replace(/\.$/, "")));
      $('[data-melding]').textContent = `Sjekk ${navn.join(', ')}.`;
      ugyldige[0].focus();
      return;
    }
    $('[data-melding]').textContent = '';
    kunde = Object.fromEntries(new FormData(skjema));
    const r = regn();
    $('[data-vipps-nr]').textContent = `Mobil ${kunde.mobil}`;
    $('[data-vipps-belop]').textContent = BK.kr(r.total);
    $('[data-vipps-hva]').textContent = `${BK.tall(r.plugger)} plugger fra Scoop-slippet, frakt inkludert`;
    const betal = $('[data-betal]');
    betal.textContent = 'Betal';
    betal.removeAttribute('aria-busy');
    gaaTil('vipps');
  });

  $('[data-avbryt]').addEventListener('click', () => {
    gaaTil('levering');
    $('[data-melding]').textContent = 'Betalingen ble avbrutt. Plugger og adresse er tatt vare på.';
  });

  $('[data-betal]').addEventListener('click', (e) => {
    const b = e.currentTarget;
    if (b.getAttribute('aria-busy') === 'true') return;
    b.setAttribute('aria-busy', 'true');
    b.textContent = 'Venter på Vipps …';
    setTimeout(bekreft, 1100);
  });

  function bekreft() {
    const r = regn();
    // Sjekk igjen at pluggene fortsatt er ledige (en annen fane kan ha bestilt).
    solgt = BK.solgt();
    const for_mange = r.linjer.find((l) => l.n > BK.ledige(l.s.id, solgt));
    if (for_mange) {
      kurv = lesKurv();
      oppdater();
      gaaTil('velg');
      live.textContent = `Det er ikke lenger nok ${for_mange.s.navn}. Brettet ditt er justert.`;
      return;
    }
    r.linjer.forEach((l) => (solgt[l.s.id] = (solgt[l.s.id] || 0) + l.n));
    BK.skriv('bk9a-solgt', solgt);

    const fornavn = kunde.navn.trim().split(/\s+/)[0];
    $('[data-takk-tekst]').textContent =
      `${fornavn}, du har bestilt ${BK.tall(r.plugger)} plugger fra Scoop-slippet og betalt ${BK.kr(r.total)} med Vipps til Fjola\u00a0·\u00a0Blom i vase. ` +
      `Pluggene sendes til ${kunde.adresse}, ${kunde.postnr} ${kunde.sted}.`;
    $('[data-ordre]').textContent = `Bestilling ${String(Math.floor(1000 + Math.random() * 9000))} · prototype`;
    tegnBrett($('[data-takk-brett]'), kurv, false);
    $('[data-takk-sum]').innerHTML = sumHtml(r);

    kurv = {};
    forrigeCeller = new Set();
    oppdater();
    gaaTil('takk');
  }

  $('[data-ny]').addEventListener('click', () => gaaTil('velg'));

  $('[data-nullstill]').addEventListener('click', () => {
    localStorage.removeItem(KURV);
    localStorage.removeItem('bk9a-solgt');
    location.href = location.pathname;
  });

  // ---------- Start ----------

  oppdater();
  forrigeCeller = new Set($$('[data-k]').map((c) => c.dataset.k));
  if (location.hash.startsWith('#sort-')) {
    const mål = document.getElementById(location.hash.slice(1));
    if (mål) requestAnimationFrame(() => mål.scrollIntoView());
  }
})();

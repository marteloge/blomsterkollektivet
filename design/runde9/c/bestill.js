/* Bestilling som prototype. Ingenting sendes; tilstanden ligger i localStorage. */
(function () {
  var B = window.BK, S = B.slipp, kr = B.kr;
  var NOKKEL = 'blomsterkollektivet-r9c';
  var STEG = ['velg', 'levering', 'vipps', 'kvittering'];
  var sortEtterId = {};
  S.sorter.forEach(function (s) { sortEtterId[s.id] = s; });
  var serieNavn = {};
  S.serier.forEach(function (s) { serieNavn[s.id] = s.navn; });

  /* ---------- tilstand ---------- */
  var st = les() || {};
  st.valg = st.valg || {};
  st.kunde = st.kunde || {};
  S.sorter.forEach(function (s) {
    var v = st.valg[s.id] || {};
    st.valg[s.id] = { 3: v[3] | 0, 6: v[6] | 0, 12: v[12] | 0 };
    // ta aldri mer enn det som finnes, også om lagret tilstand er gammel
    while (plugger(s.id) > s.antall) {
      var p = [12, 6, 3].find(function (n) { return st.valg[s.id][n] > 0; });
      st.valg[s.id][p]--;
    }
  });

  function les() {
    try { return JSON.parse(localStorage.getItem(NOKKEL)); } catch (e) { return null; }
  }
  function lagre() {
    try { localStorage.setItem(NOKKEL, JSON.stringify(st)); } catch (e) { /* privat modus: behold i minnet */ }
  }

  function plugger(id) {
    var v = st.valg[id];
    return v[3] * 3 + v[6] * 6 + v[12] * 12;
  }
  function sum() {
    var n = 0, varer = 0;
    S.sorter.forEach(function (s) {
      B.pakker.forEach(function (p) {
        var k = st.valg[s.id][p.n];
        n += k * p.n;
        varer += k * p.pris;
      });
    });
    var liste = n * B.prisPerPlugg;
    var frakt = n > 0 ? B.frakt : 0;
    return { plugger: n, liste: liste, rabatt: liste - varer, varer: varer, frakt: frakt, total: varer + frakt };
  }

  /* ---------- hjelpere ---------- */
  function el(tag, attr, html) {
    var e = document.createElement(tag);
    if (attr) Object.keys(attr).forEach(function (k) { e.setAttribute(k, attr[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function plugg(n) { return n === 1 ? '1 plugg' : B.tall.format(n) + ' plugger'; }
  var lyd = document.getElementById('lyd');
  function si(t) { lyd.textContent = ''; setTimeout(function () { lyd.textContent = t; }, 30); }

  /* ---------- sortliste ---------- */
  var sortUt = document.getElementById('sorter');
  var kort = {};

  S.serier.forEach(function (serie) {
    var hode = el('div', { class: 'serie-hode' }, '<h2>' + serie.navn + '</h2><p>' + serie.om + '</p>');
    sortUt.appendChild(hode);
    var ul = el('ul', { class: 'sortliste' });
    S.sorter.filter(function (s) { return s.serie === serie.id; }).forEach(function (s) {
      var li = el('li', { class: 'sort', style: '--c:' + s.hex, id: 'sort-' + s.id });
      var celler = '';
      for (var i = 0; i < s.antall; i++) celler += '<i></i>';
      li.innerHTML =
        '<div class="bilde"><div class="rute"><img src="' + s.bilde + '" alt="Blomsterhode av ' + serie.navn + ' ' + s.navn + ', ' + s.farge + '." width="380" height="380" loading="lazy"></div></div>' +
        '<div>' +
          '<div class="navn"><h3>' + s.navn + '</h3><span>' + serie.navn + ' · ' + s.farge + '</span></div>' +
          '<p class="igjen" data-igjen></p>' +
          '<div class="sortbrett" aria-hidden="true">' + celler + '</div>' +
        '</div>' +
        '<div class="pakkevalg" role="group" aria-label="Pakker av ' + s.navn + '">' +
          B.pakker.map(function (p) {
            var mini = '';
            for (var j = 0; j < p.n; j++) mini += '<i></i>';
            var kol = p.n === 12 ? 4 : 3;
            return '<div class="pakke" data-n="' + p.n + '">' +
              '<button class="legg" type="button" data-legg="' + p.n + '" aria-label="Legg til en pakke med ' + p.n + ' ' + s.navn + ' for ' + kr(p.pris) + '">' +
                '<span class="minibrett" style="grid-template-columns:repeat(' + kol + ',8px)" aria-hidden="true">' + mini + '</span>' +
                '<span class="ant-pl">' + p.n + ' plugger</span>' +
                '<span class="pris tall">' + kr(p.pris) + (p.rabatt ? ' <small>−' + p.rabatt + '&nbsp;%</small>' : '') + '</span>' +
              '</button>' +
              '<div class="teller" hidden>' +
                '<button class="rundknapp" type="button" data-ta="' + p.n + '" aria-label="Ta bort en pakke med ' + p.n + ' ' + s.navn + '">−</button>' +
                '<span data-k class="tall"></span>' +
                '<button class="rundknapp" type="button" data-legg="' + p.n + '" aria-label="Legg til en pakke til med ' + p.n + ' ' + s.navn + '">+</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<p class="melding" data-melding role="status"></p>';
      ul.appendChild(li);
      kort[s.id] = {
        li: li,
        igjen: li.querySelector('[data-igjen]'),
        celler: li.querySelectorAll('.sortbrett i'),
        melding: li.querySelector('[data-melding]'),
        pakker: li.querySelectorAll('.pakke')
      };
      li.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b || b.disabled) return;
        if (b.dataset.legg) endre(s.id, +b.dataset.legg, 1);
        else if (b.dataset.ta) endre(s.id, +b.dataset.ta, -1);
      });
    });
    sortUt.appendChild(ul);
  });

  function endre(id, n, d) {
    var s = sortEtterId[id], v = st.valg[id];
    if (d > 0 && plugger(id) + n > s.antall) {
      kort[id].melding.textContent = 'Det er bare ' + plugg(s.antall - plugger(id)) + ' igjen av ' + s.navn + '.';
      return;
    }
    v[n] = Math.max(0, v[n] + d);
    kort[id].melding.textContent = '';
    lagre();
    tegn();
    var t = sum();
    si((d > 0 ? 'La til ' : 'Tok bort ') + n + ' ' + s.navn + '. ' + plugg(t.plugger) + ' i brettet, ' + kr(t.total) + ' med frakt.');
  }

  function tomSort(id) {
    st.valg[id] = { 3: 0, 6: 0, 12: 0 };
    kort[id].melding.textContent = '';
    lagre();
    tegn();
    si(sortEtterId[id].navn + ' er tatt ut av brettet.');
  }

  /* ---------- tegning ---------- */
  function tegnSort(s) {
    var k = kort[s.id], mine = plugger(s.id), igjen = s.antall - mine, v = st.valg[s.id];
    k.igjen.innerHTML = mine
      ? '<b>' + plugg(mine) + ' er dine.</b> ' + (igjen ? B.tall.format(igjen) + ' av ' + s.antall + ' er ledige.' : '<span class="tomt">Ingen flere ledige.</span>')
      : '<b>' + s.antall + ' plugger</b> i slippet, alle ledige.';
    for (var i = 0; i < k.celler.length; i++) k.celler[i].classList.toggle('din', i < mine);
    k.pakker.forEach(function (pk) {
      var n = +pk.dataset.n, ant = v[n];
      pk.classList.toggle('valgt', ant > 0);
      var full = mine + n > s.antall;
      pk.querySelector('.legg').disabled = full;
      pk.querySelector('.teller').hidden = ant === 0;
      pk.querySelector('[data-k]').innerHTML = '×' + ant + '<span class="sr"> ' + (ant === 1 ? 'pakke' : 'pakker') + '</span>';
      pk.querySelector('.teller [data-legg]').disabled = full;
    });
  }

  function linjer() {
    return S.sorter.filter(function (s) { return plugger(s.id) > 0; }).map(function (s) {
      var v = st.valg[s.id], deler = [], pris = 0;
      [12, 6, 3].forEach(function (n) {
        if (v[n]) { deler.push(v[n] + ' × ' + n); pris += v[n] * B.pakker.find(function (p) { return p.n === n; }).pris; }
      });
      return { s: s, n: plugger(s.id), deler: deler, pris: pris };
    });
  }

  var MAKS_RUTER = 96;
  function brettHtml(ls) {
    var html = '', vist = 0, total = 0;
    ls.forEach(function (l) {
      total += l.n;
      for (var i = 0; i < l.n && vist < MAKS_RUTER; i++, vist++) {
        html += '<span class="rute"><img src="' + l.s.bilde + '" alt="" width="380" height="380"></span>';
      }
    });
    if (total > vist) html += '<span class="flere">+ ' + plugg(total - vist) + ' til</span>';
    return html;
  }

  function tegnKurv(ut, lesemodus) {
    var ls = linjer(), t = sum();
    var html = '<div class="dittbrett"' + (t.plugger ? ' role="img" aria-label="Brettet ditt med ' + plugg(t.plugger) + '"' : '') + '>' +
      (t.plugger ? brettHtml(ls) : '<span class="tomt">Tomt ennå. Velg en pakke, så fylles rutene her.</span>') + '</div>';
    if (t.plugger) {
      html += '<ul class="linjer">' + ls.map(function (l) {
        return '<li style="--c:' + l.s.hex + '"><span class="l-navn">' + l.s.navn + '</span><span class="l-pris">' + kr(l.pris) + '</span>' +
          '<span class="l-detalj">' + l.deler.join(' + ') + ' = ' + plugg(l.n) +
          (lesemodus ? '' : ' <button class="fjern" type="button" data-fjern="' + l.s.id + '" aria-label="Ta ' + l.s.navn + ' ut av brettet">Ta ut</button>') +
          '</span></li>';
      }).join('') + '</ul>';
      html += '<dl class="summer">' +
        '<div><dt>' + plugg(t.plugger) + ' à 75 kr</dt><dd>' + kr(t.liste) + '</dd></div>' +
        (t.rabatt > 0 ? '<div class="rabatt"><dt>Pakkerabatt</dt><dd>−' + kr(t.rabatt) + '</dd></div>' : '') +
        '<div><dt>Frakt</dt><dd>' + kr(t.frakt) + '</dd></div>' +
        '<div class="total"><dt>Å betale</dt><dd>' + kr(t.total) + '</dd></div>' +
        '</dl>';
      if (lesemodus) html += '<button class="tom-knapp" type="button" data-til="velg">Endre plugger</button>';
      else html += '<button class="tom-knapp" type="button" data-tom>Tøm brettet</button>';
    }
    ut.innerHTML = html;
  }

  function tegn() {
    S.sorter.forEach(tegnSort);
    var t = sum();
    document.getElementById('status-tall').textContent = B.tall.format(S.totalt) + ' plugger i slippet';
    document.getElementById('status-din').innerHTML = t.plugger
      ? '<b style="color:var(--etikett)">' + plugg(t.plugger) + '</b> er dine. ' + B.tall.format(S.totalt - t.plugger) + ' er ledige.'
      : 'Du har ikke valgt noe ennå.';
    document.querySelectorAll('[data-kurv]').forEach(function (k) { tegnKurv(k, k.hasAttribute('data-les')); });
    document.querySelectorAll('.videre, .bunnlinje .knapp').forEach(function (b) { b.disabled = !t.plugger; });
    var bl = document.getElementById('bunnlinje');
    bl.hidden = !t.plugger || st.steg !== 'velg';
    document.getElementById('bl-sum').textContent = plugg(t.plugger) + ' · ' + kr(t.total);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.fjern) tomSort(b.dataset.fjern);
    else if (b.hasAttribute('data-tom')) {
      S.sorter.forEach(function (s) { st.valg[s.id] = { 3: 0, 6: 0, 12: 0 }; });
      lagre(); tegn(); si('Brettet er tømt.');
    } else if (b.dataset.til) gaTil(b.dataset.til);
  });

  /* ---------- steg ---------- */
  function lovlig(steg) {
    var t = sum();
    if (steg === 'kvittering') return !!st.ordre;
    if (steg === 'velg') return true;
    if (!t.plugger) return false;
    if (steg === 'vipps') return !!st.kunde.ok;
    return true;
  }

  function vis(steg, fokus) {
    if (!lovlig(steg)) steg = st.ordre ? 'kvittering' : 'velg';
    if (location.hash && location.hash !== '#' + steg) history.replaceState(null, '', '#' + steg);
    st.steg = steg;
    lagre();
    document.querySelectorAll('[data-vy]').forEach(function (v) { v.hidden = v.dataset.vy !== steg; });
    var i = STEG.indexOf(steg);
    document.querySelectorAll('#steg li').forEach(function (li, j) {
      if (j === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.classList.toggle('ferdig', j < i);
    });
    if (steg === 'levering') fyllSkjema();
    if (steg === 'vipps') {
      document.getElementById('telefon').classList.remove('jobber');
      document.getElementById('v-belop').textContent = kr(sum().total);
      document.getElementById('v-nr').textContent = 'Fra mobil ' + st.kunde.mobil.replace(/(\d{3})(\d{2})(\d{3})/, '$1 $2 $3');
    }
    if (steg === 'kvittering') tegnKvittering();
    tegn();
    if (fokus) {
      window.scrollTo(0, 0);
      var h = document.querySelector('[data-vy="' + steg + '"] h1');
      if (h) h.focus({ preventScroll: true });
      if (steg === 'vipps') document.getElementById('godkjenn').focus({ preventScroll: true });
    }
  }

  function gaTil(steg) {
    if (location.hash !== '#' + steg) history.pushState(null, '', '#' + steg);
    vis(steg, true);
  }
  window.addEventListener('popstate', function () { vis(location.hash.slice(1) || 'velg', true); });

  /* ---------- levering ---------- */
  var skjema = document.getElementById('skjema');
  var regler = {
    navn: function (v) { return v.trim().length > 1 || 'Skriv navnet ditt.'; },
    epost: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Skriv en e-postadresse, for eksempel navn@eksempel.no.'; },
    mobil: function (v) { return /^[49]\d{7}$/.test(v.replace(/\s/g, '').replace(/^\+47/, '')) || 'Skriv et norsk mobilnummer med 8 siffer.'; },
    adresse: function (v) { return v.trim().length > 2 || 'Skriv gateadressen.'; },
    postnr: function (v) { return /^\d{4}$/.test(v.trim()) || 'Postnummeret har 4 siffer.'; },
    sted: function (v) { return v.trim().length > 1 || 'Skriv poststedet.'; },
    beskyttet: function (v, inp) { return inp.checked || 'Kryss av for at du har lest dette.'; }
  };

  function fyllSkjema() {
    Object.keys(regler).forEach(function (n) {
      var inp = skjema.elements[n];
      if (n === 'beskyttet') inp.checked = !!st.kunde.beskyttet;
      else if (st.kunde[n]) inp.value = st.kunde[n];
    });
  }

  function sjekk(inp) {
    var r = regler[inp.name](inp.value, inp);
    var felt = inp.closest('.felt');
    var feil = felt.querySelector('.feil');
    if (r === true) {
      inp.removeAttribute('aria-invalid');
      if (feil) feil.remove();
      inp.setAttribute('aria-describedby', inp.id === 'f-mobil' ? 'h-mobil' : '');
      if (!inp.getAttribute('aria-describedby')) inp.removeAttribute('aria-describedby');
      return true;
    }
    inp.setAttribute('aria-invalid', 'true');
    if (!feil) { feil = el('p', { class: 'feil', id: inp.id + '-feil' }); felt.appendChild(feil); }
    feil.textContent = r;
    inp.setAttribute('aria-describedby', (inp.id === 'f-mobil' ? 'h-mobil ' : '') + feil.id);
    return false;
  }

  skjema.addEventListener('input', function (e) {
    var inp = e.target;
    if (inp.name === 'beskyttet') st.kunde.beskyttet = inp.checked;
    else st.kunde[inp.name] = inp.value;
    st.kunde.ok = false;
    lagre();
    if (inp.getAttribute('aria-invalid')) sjekk(inp);
  });
  skjema.addEventListener('change', function (e) { if (e.target.getAttribute('aria-invalid')) sjekk(e.target); });

  skjema.addEventListener('submit', function (e) {
    e.preventDefault();
    var forste = null;
    Object.keys(regler).forEach(function (n) {
      var inp = skjema.elements[n];
      if (!sjekk(inp) && !forste) forste = inp;
    });
    if (forste) { forste.focus(); si('Noe mangler i skjemaet.'); return; }
    st.kunde.mobil = skjema.elements.mobil.value.replace(/\s/g, '').replace(/^\+47/, '');
    st.kunde.ok = true;
    lagre();
    gaTil('vipps');
  });

  /* ---------- vipps ---------- */
  document.getElementById('godkjenn').addEventListener('click', function () {
    var tlf = document.getElementById('telefon');
    tlf.classList.add('jobber');
    setTimeout(function () {
      var t = sum();
      st.ordre = { linjer: linjer().map(function (l) { return { id: l.s.id, n: l.n, deler: l.deler }; }), sum: t, navn: st.kunde.navn };
      S.sorter.forEach(function (s) { st.valg[s.id] = { 3: 0, 6: 0, 12: 0 }; });
      st.kunde.ok = false;
      lagre();
      history.replaceState(null, '', '#kvittering');
      vis('kvittering', true);
    }, 1400);
  });

  /* ---------- kvittering ---------- */
  function tegnKvittering() {
    var o = st.ordre, fornavn = (o.navn || '').trim().split(/\s+/)[0];
    document.getElementById('kv-ingress').textContent =
      'Takk' + (fornavn ? ', ' + fornavn : '') + '. Du har forhåndsbestilt ' + plugg(o.sum.plugger) + ' fra slipp 01, Scoop. Fjola · Blom i vase pakker og sender dem.';
    var rot = [-1.2, 0.8, -0.5, 1.1, -0.9, 0.6];
    document.getElementById('kv-pinner').innerHTML = o.linjer.map(function (l, i) {
      var s = sortEtterId[l.id];
      return '<li style="--rot:' + rot[i % rot.length] + 'deg"><span class="pinne" style="--c:' + s.hex + '"><i aria-hidden="true"></i><b>' + s.navn + '</b><small>' + serieNavn[s.serie] + '</small><span>' + plugg(l.n) + '</span></span></li>';
    }).join('');
    var brett = document.getElementById('kv-brett');
    brett.innerHTML = brettHtml(o.linjer.map(function (l) { return { s: sortEtterId[l.id], n: l.n }; }));
    brett.setAttribute('aria-label', 'Brettet ditt med ' + plugg(o.sum.plugger));
    document.getElementById('kv-sum').textContent = kr(o.sum.total);
  }

  document.getElementById('ny').addEventListener('click', function () {
    st.ordre = null;
    lagre();
    gaTil('velg');
  });

  /* ---------- start ---------- */
  var start = location.hash.slice(1);
  if (start === 'vipps') start = 'levering';
  vis(STEG.indexOf(start) > -1 ? start : 'velg', false);
})();

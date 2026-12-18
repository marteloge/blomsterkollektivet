/* Felles for forsiden og bestillingen: slippet, priser, lagring og bedet. */
(function () {
  'use strict';

  const BILDER = '../../assets/';

  const SLIPP = {
    id: 'scoop-2027',
    navn: 'Scoop',
    art: 'Scabiosa atropurpurea',
    bonde: { navn: 'Fjola', merke: 'Blom i vase', sted: 'Jæren', ig: 'blomivase' },
    sendes: 'april 2027',
    serier: {
      'Scoop': 'Tette, runde blomsterhoder.',
      'Focal Scoop': 'De største hodene, 8–10 cm.',
      'Bon Bon Scoop': 'Helt fylte, formet som en kule.',
      'Hoop Scoop': 'Tofarget.'
    },
    sorter: [
      { id: 'banana', navn: 'Banana', serie: 'Scoop', farge: 'lys gul', antall: 104, gruppe: 'lys', hex: '#efe0a0' },
      { id: 'marshmallow', navn: 'Marshmallow', serie: 'Scoop', farge: 'rosa og hvit', antall: 208, gruppe: 'rosa', hex: '#eab0c3' },
      { id: 'candy', navn: 'Candy', serie: 'Scoop', farge: 'rosa', antall: 104, gruppe: 'rosa', hex: '#e783a3' },
      { id: 'lavender', navn: 'Lavender', serie: 'Scoop', farge: 'pastell lavendel', antall: 104, gruppe: 'lavendel', hex: '#b7a5d8' },
      { id: 'raspberry-ripple', navn: 'Raspberry Ripple', serie: 'Scoop', farge: 'klar rød', antall: 104, gruppe: 'mork', hex: '#d63b4f' },
      { id: 'red-velvet', navn: 'Red Velvet', serie: 'Scoop', farge: 'mørk lilla', antall: 104, gruppe: 'mork', hex: '#7a1d4a' },
      { id: 'sweet-cherry', navn: 'Sweet Cherry', serie: 'Scoop', farge: 'mørk lilla', antall: 104, gruppe: 'mork', hex: '#8e2450' },
      { id: 'focal-white', navn: 'White', serie: 'Focal Scoop', farge: 'hvit', antall: 104, gruppe: 'lys', hex: '#f6f3ec' },
      { id: 'focal-popsicle', navn: 'Popsicle', serie: 'Focal Scoop', farge: 'sterk rosa', antall: 104, gruppe: 'rosa', hex: '#e2427f' },
      { id: 'bonbon-french-vanilla', navn: 'French Vanilla', serie: 'Bon Bon Scoop', farge: 'hvit med rosa skjær', antall: 312, gruppe: 'lys', hex: '#f4ddd6' },
      { id: 'bonbon-sweetness', navn: 'Sweetness', serie: 'Bon Bon Scoop', farge: 'lys lavendel', antall: 104, gruppe: 'lavendel', hex: '#cdbde6' },
      { id: 'bonbon-punch', navn: 'Punch', serie: 'Bon Bon Scoop', farge: 'rosa og hvit', antall: 104, gruppe: 'rosa', hex: '#f09ab5' },
      { id: 'hoop-strawberry', navn: 'Strawberry', serie: 'Hoop Scoop', farge: 'rosa og hvit', antall: 104, gruppe: 'rosa', hex: '#e8708f' }
    ]
  };

  const PRIS_PLUGG = 75;
  const FRAKT = 79;
  const PAKKER = [
    { n: 3, pris: 225, rabatt: 0 },
    { n: 6, pris: 427.5, rabatt: 5 },
    { n: 12, pris: 810, rabatt: 10 }
  ];

  const sortMap = Object.fromEntries(SLIPP.sorter.map((s) => [s.id, s]));

  /* Kronebeløp: hele kroner uten øre, ellers to desimaler. */
  const fmtHel = new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 0 });
  const fmtOre = new Intl.NumberFormat('nb-NO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function kr(belop) {
    const b = Math.round(belop * 100) / 100;
    return (Number.isInteger(b) ? fmtHel.format(b) : fmtOre.format(b)) + '\u00a0kr';
  }
  function tall(n) { return fmtHel.format(n); }

  /* Lagring. Bedet og det som er bestilt før, ligger i localStorage. */
  const NOKKEL_BED = 'bk9b-bed';
  const NOKKEL_BESTILT = 'bk9b-bestilt';
  const NOKKEL_ORDRE = 'bk9b-ordre';

  function les(nokkel, standard) {
    try {
      const v = JSON.parse(localStorage.getItem(nokkel));
      return v && typeof v === 'object' ? v : standard;
    } catch (e) { return standard; }
  }
  function skriv(nokkel, verdi) {
    try { localStorage.setItem(nokkel, JSON.stringify(verdi)); } catch (e) { /* privat modus: bare i minnet */ }
  }

  function bestilt(id) { return Number(les(NOKKEL_BESTILT, {})[id]) || 0; }
  /* Plugger igjen i slippet før det som ligger i bedet ditt. */
  function igjen(id) { return Math.max(0, sortMap[id].antall - bestilt(id)); }

  /* Bedet: { sortId: { 3: antallPakker, 6: …, 12: … } } */
  function pluggerI(linje) {
    return PAKKER.reduce((sum, p) => sum + p.n * (Number(linje && linje[p.n]) || 0), 0);
  }

  function regnUt(bed) {
    let plugger = 0, brutto = 0, netto = 0;
    const linjer = [];
    SLIPP.sorter.forEach((s) => {
      const l = bed[s.id];
      if (!l) return;
      PAKKER.forEach((p) => {
        const k = Number(l[p.n]) || 0;
        if (!k) return;
        plugger += p.n * k;
        brutto += p.n * k * PRIS_PLUGG;
        netto += p.pris * k;
        linjer.push({ sort: s, pakke: p, antall: k });
      });
    });
    const frakt = plugger ? FRAKT : 0;
    return { plugger, brutto, rabatt: brutto - netto, netto, frakt, total: netto + frakt, linjer };
  }

  /* Liste med én sortId per plugg, gruppert per sort i slippets rekkefølge. */
  function pluggliste(bed) {
    const ut = [];
    SLIPP.sorter.forEach((s) => {
      const n = pluggerI(bed[s.id]);
      for (let i = 0; i < n; i++) ut.push(s.id);
    });
    return ut;
  }

  /* Liten deterministisk tilfeldighet, så bedet ser likt ut fra gang til gang. */
  function tilfeldig(frø) {
    let a = frø >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function stokk(liste, frø) {
    const r = tilfeldig(frø);
    const a = liste.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function bilde(id) { return BILDER + 'scoop/' + id + '.webp'; }

  /* Tegner et bed sett ovenfra. Hver plass har hull, plugg og blomst;
     hva som vises styres av CSS-variabelen --t (0 i dag … 3 sommer). */
  function tegnBed(el, ids, valg) {
    const kol = valg.kol;
    const tomme = valg.tomme || 0;
    const storrelse = valg.storrelse || 1.3;
    const r = tilfeldig(valg.frø || 7);
    el.style.setProperty('--kol', kol);
    let html = '';
    ids.forEach((id) => {
      const x = ((r() - 0.5) * 16).toFixed(1);
      const y = ((r() - 0.5) * 16).toFixed(1);
      const rot = Math.round((r() - 0.5) * 70);
      const s = (storrelse * (0.86 + r() * 0.28)).toFixed(2);
      const rr = Math.round(r() * 360);
      html += '<span class="plass" style="--x:' + x + '%;--y:' + y + '%;--r:' + rot + 'deg;--rr:' + rr + 'deg;--s:' + s + '">'
        + '<i class="hull"></i>'
        + '<svg class="rosett" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false"><use href="#rosett" x="-50" y="-50" width="100" height="100"/></svg>'
        + '<img class="hode" src="' + bilde(id) + '" alt="" decoding="async">'
        + '</span>';
    });
    for (let i = 0; i < tomme; i++) html += '<span class="plass tom"><i class="hull"></i></span>';
    el.innerHTML = html;
  }

  /* Rosetten i pluggene, tegnet én gang per side. */
  function leggInnRosett() {
    if (document.getElementById('rosett')) return;
    const blad = [0, 72, 144, 216, 288].map((v, i) => {
      const k = [1, 0.82, 0.95, 0.78, 0.9][i];
      return '<g transform="rotate(' + v + ') scale(' + k + ')">'
        + '<path d="M0 -6 C7 -12 15 -27 9 -39 C5 -47 -5 -47 -9 -39 C-15 -27 -7 -12 0 -6Z" fill="#86b24e"/>'
        + '<path d="M0 -8 L0 -40" stroke="#5c8a31" stroke-width="1.6" fill="none"/></g>';
    }).join('');
    const svg = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
      + '<symbol id="rosett" viewBox="-50 -50 100 100">'
      + '<rect x="-17" y="-17" width="34" height="34" rx="8" fill="#5b3f2c"/>'
      + '<rect x="-13" y="-13" width="26" height="26" rx="6" fill="#6e4d36"/>'
      + blad
      + '</symbol></defs></svg>';
    document.body.insertAdjacentHTML('afterbegin', svg);
  }

  const STADIER = [
    { t: 0, kort: 'I dag', tekst: 'Du bestiller og betaler. Plassene er dine.' },
    { t: 1, kort: 'April 2027', tekst: 'Pluggene kommer i posten, hele slippet samme uke.' },
    { t: 2, kort: 'Etter frosten', tekst: 'Du planter dem ut i bedet.' },
    { t: 3, kort: 'Sommer', tekst: 'Du står i bedet og klipper.' }
  ];

  window.BK = {
    SLIPP, PRIS_PLUGG, FRAKT, PAKKER, STADIER, sortMap,
    kr, tall, les, skriv, bestilt, igjen, pluggerI, regnUt, pluggliste,
    stokk, bilde, tegnBed, leggInnRosett, tilfeldig,
    NOKKEL_BED, NOKKEL_BESTILT, NOKKEL_ORDRE
  };
})();

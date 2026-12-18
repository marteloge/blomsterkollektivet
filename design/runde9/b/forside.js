(function () {
  'use strict';
  const { SLIPP, STADIER, sortMap } = BK;
  BK.leggInnRosett();

  /* Toppen: et bed i rader, to sorter à tre plugger per rad. */
  const rader = [
    ['banana', 'focal-white'],
    ['bonbon-french-vanilla', 'marshmallow'],
    ['candy', 'hoop-strawberry'],
    ['focal-popsicle', 'raspberry-ripple'],
    ['lavender', 'bonbon-sweetness'],
    ['red-velvet', 'sweet-cherry']
  ];
  const ids = [];
  rader.forEach(([a, b]) => { for (let i = 0; i < 3; i++) ids.push(a); for (let i = 0; i < 3; i++) ids.push(b); });
  const bed = document.getElementById('helt-bed');
  BK.tegnBed(bed, ids, { kol: 6, storrelse: 1.42, frø: 11 });
  document.getElementById('helt-rader').innerHTML = rader
    .map(([a, b]) => '<li><span>' + sortMap[a].navn + '<br>' + sortMap[b].navn + '</span></li>').join('');

  /* Tidslinjen: dra fra i dag til sommer. */
  const tid = document.getElementById('tid');
  const tidTekst = document.getElementById('tid-tekst');
  const stegEl = document.getElementById('tid-steg');
  stegEl.innerHTML = STADIER.map((s) =>
    '<button type="button" data-t="' + s.t + '" style="--p:' + (s.t / 3) + '">' + s.kort + '</button>').join('');

  function stadium(t) { return STADIER[Math.min(3, Math.round(t))]; }
  let sist = null;
  function settTid(t) {
    bed.style.setProperty('--t', t);
    const s = stadium(t);
    if (s !== sist) {
      sist = s;
      const tekst = s.kort + ': ' + s.tekst;
      tidTekst.textContent = tekst;
      tid.setAttribute('aria-valuetext', tekst);
      stegEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.t) === s.t)));
    }
  }
  let anim = 0;
  function glid(til, varighet) {
    cancelAnimationFrame(anim);
    const fra = Number(tid.value);
    const start = performance.now();
    function steg(na) {
      const p = Math.min(1, (na - start) / varighet);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const t = fra + (til - fra) * e;
      tid.value = t;
      settTid(t);
      if (p < 1) anim = requestAnimationFrame(steg);
    }
    anim = requestAnimationFrame(steg);
  }
  tid.addEventListener('input', () => { cancelAnimationFrame(anim); settTid(Number(tid.value)); });
  tid.addEventListener('change', () => glid(Math.round(Number(tid.value)), 350));
  stegEl.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) glid(Number(b.dataset.t), 900);
  });

  const roligst = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (roligst) {
    settTid(3);
  } else {
    tid.value = 0; settTid(0);
    setTimeout(() => glid(3, 2600), 500);
  }

  /* Sortveggen: alle sortene i slippet, gruppert etter serie. */
  const serier = [...new Set(SLIPP.sorter.map((s) => s.serie))];
  document.getElementById('sortvegg').innerHTML = serier.map((serie) => {
    const sorter = SLIPP.sorter.filter((s) => s.serie === serie);
    return '<section class="serie" aria-label="' + serie + '">'
      + '<h3 class="serie-navn">' + serie + ' <span>' + SLIPP.serier[serie] + '</span></h3>'
      + '<ul class="sortrad">' + sorter.map((s) =>
        '<li class="sortkort">'
        + '<img src="' + BK.bilde(s.id) + '" alt="Blomsterhode av ' + s.navn + ', ' + s.farge + '." width="380" height="380" loading="lazy">'
        + '<strong>' + s.navn + '</strong>'
        + '<span>' + s.farge + '</span>'
        + '<span class="mal">' + BK.tall(BK.igjen(s.id)) + ' av ' + BK.tall(s.antall) + ' ledige</span>'
        + '</li>').join('') + '</ul></section>';
  }).join('');

  /* Brettet: hele slippet som ruter, én per plugg. */
  const lerret = document.getElementById('brett');
  const alle = SLIPP.sorter.reduce((s, x) => s + x.antall, 0);
  const ledige = SLIPP.sorter.reduce((s, x) => s + BK.igjen(x.id), 0);
  document.getElementById('brett-igjen').textContent = BK.tall(ledige);
  document.getElementById('brett-alle').textContent = BK.tall(alle);
  document.getElementById('brett-forklaring').innerHTML = SLIPP.sorter.map((s) =>
    '<li><i style="background:' + s.hex + '"></i>' + s.navn + ' <span>' + BK.tall(s.antall) + '</span></li>').join('');

  function tegnBrett() {
    const bredde = lerret.parentElement.clientWidth;
    const kol = bredde < 520 ? 32 : 52;
    const rute = bredde / kol;
    const radAntall = Math.ceil(alle / kol);
    const dpr = window.devicePixelRatio || 1;
    lerret.style.width = bredde + 'px';
    lerret.style.height = (rute * radAntall) + 'px';
    lerret.width = Math.round(bredde * dpr);
    lerret.height = Math.round(rute * radAntall * dpr);
    const c = lerret.getContext('2d');
    c.scale(dpr, dpr);
    let i = 0;
    SLIPP.sorter.forEach((s) => {
      const tatt = s.antall - BK.igjen(s.id);
      for (let k = 0; k < s.antall; k++, i++) {
        const x = (i % kol) * rute, y = Math.floor(i / kol) * rute;
        c.fillStyle = '#21170f';
        c.fillRect(x + 0.5, y + 0.5, rute - 1, rute - 1);
        c.beginPath();
        c.arc(x + rute / 2, y + rute / 2, rute * 0.34, 0, Math.PI * 2);
        if (k < tatt) {
          c.strokeStyle = s.hex; c.lineWidth = 1; c.stroke();
        } else {
          c.fillStyle = s.hex; c.fill();
        }
      }
    });
  }
  tegnBrett();
  let venter = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(venter); venter = requestAnimationFrame(tegnBrett); });
})();

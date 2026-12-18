(() => {
  const roligere = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const solgt = BK.solgt();
  const tilfeldig = (a, b) => a + Math.random() * (b - a);

  // Brettet i toppen: 13 kolonner (én per sort) × 8 rader.
  const brett = document.querySelector('.helt .brett');
  const tagger = document.querySelector('.tagger');
  const celler = document.createDocumentFragment();
  for (let rad = 0; rad < 8; rad++) {
    SLIPP.sorter.forEach((s, kol) => {
      const c = document.createElement('div');
      c.className = 'celle';
      c.style.setProperty('--d', `${Math.round(kol * 35 + rad * 60 + tilfeldig(0, 140))}ms`);
      c.style.setProperty('--r', `${Math.round(tilfeldig(-25, 25))}deg`);
      c.style.setProperty('--s', tilfeldig(0.82, 1.08).toFixed(2));
      c.innerHTML = `<i class="spire"></i><i class="hode" style="background-image:url(${BK.bilde(s.id)})"></i>`;
      celler.append(c);
    });
  }
  brett.append(celler);
  tagger.innerHTML = SLIPP.sorter.map((s) => `<span>${s.navn}</span>`).join('');

  const tekster = [
    'Nå er brettet tomt. Du velger sorter og antall, og betaler for plassen din.',
    'Bonden har dyrket plantene fram. Hele slippet sendes samme uke i april 2027.',
    'Du planter ut når frosten er over. Hver kolonne er én av de 13 sortene i Scoop.',
  ];
  const tekst = document.querySelector('.brett-tekst');
  const knapper = [...document.querySelectorAll('.tid button')];
  const settSteg = (steg) => {
    brett.dataset.steg = steg;
    knapper.forEach((k) => k.setAttribute('aria-pressed', String(Number(k.dataset.steg) === steg)));
    tekst.textContent = tekster[steg];
  };

  let tidtakere = [];
  const stopp = () => {
    tidtakere.forEach(clearTimeout);
    tidtakere = [];
  };
  knapper.forEach((k) =>
    k.addEventListener('click', () => {
      stopp();
      settSteg(Number(k.dataset.steg));
    }),
  );

  if (roligere) {
    settSteg(2);
  } else {
    settSteg(0);
    tidtakere.push(setTimeout(() => settSteg(1), 1400));
    tidtakere.push(setTimeout(() => settSteg(2), 4200));
  }

  // Små brett i «Slik virker et slipp».
  const utvalg = ['candy', 'banana', 'lavender', 'focal-popsicle', 'marshmallow', 'red-velvet', 'bonbon-french-vanilla', 'hoop-strawberry'];
  document.querySelectorAll('[data-mini]').forEach((mini) => {
    const modus = mini.dataset.mini;
    mini.innerHTML = utvalg
      .map((id, i) => {
        const r = `--r:${Math.round(tilfeldig(-20, 20))}deg`;
        if (modus === 'tom') return '<div class="celle"></div>';
        if (modus === 'merket') return `<div class="celle${[1, 2, 5].includes(i) ? ' merket' : ''}"></div>`;
        if (modus === 'spirer') return `<div class="celle" style="${r}"><i class="spire"></i></div>`;
        return `<div class="celle" style="${r}"><i class="hode" style="background-image:url(${BK.bilde(id)})"></i></div>`;
      })
      .join('');
  });

  // Sortene i slippet, med hvor mange som er ledige.
  const liste = document.querySelector('[data-sorter]');
  liste.innerHTML = SLIPP.sorter
    .map((s) => {
      const ledige = BK.ledige(s.id, solgt);
      return `<li><a href="bestill.html#sort-${s.id}">
        <div class="runde"><img src="${BK.bilde(s.id)}" alt="Blomsterhode av ${s.navn}, ${s.farge}" loading="lazy" width="300" height="300"></div>
        <h3>${s.navn}</h3>
        <p>${s.serie}, ${s.farge}</p>
        <p class="igjen">${ledige ? `${BK.tall(ledige)} plugger ledige` : 'Tom'}</p>
      </a></li>`;
    })
    .join('');

  const totalt = SLIPP.sorter.reduce((sum, s) => sum + BK.ledige(s.id, solgt), 0);
  document.querySelector('[data-ledige-totalt]').textContent = BK.tall(totalt);
})();

(() => {
  /* ---------- Tidsbrettet ---------- */
  const brett = document.getElementById('tidsbrett');
  const tid = document.getElementById('tid');
  const fasetekst = document.getElementById('fasetekst');
  const faseMerker = document.querySelectorAll('.faser span');

  const FASER = [
    ['Nå', 'Nå:</strong> du bestiller og betaler. Plantene er ikke ferdige ennå.'],
    ['Vinter', 'Vinteren:</strong> plantene vokser videre hos bonden.'],
    ['April 2027', 'April 2027:</strong> hele slippet pakkes og sendes samme uke.'],
    ['Etter frosten', 'Etter frosten:</strong> du planter ut, og Scoop blomstrer hos deg.'],
  ];

  // Fast tilfeldighet, så brettet ser likt ut hver gang.
  let froe = 11;
  const tilfeldig = () => (froe = (froe * 9301 + 49297) % 233280) / 233280;
  const ider = SLIPP.sorter.map((s) => s.id);
  let html = '';
  for (let i = 0; i < 104; i++) {
    const id = ider[Math.floor(tilfeldig() * ider.length)];
    const reservert = tilfeldig() < 0.45 ? ' reservert' : '';
    const d = Math.round(tilfeldig() * 520);
    const r = Math.round(tilfeldig() * 70 - 35);
    html += `<div class="celle${reservert}" style="--d:${d}ms;--r:${r}deg">` +
      '<svg class="liten" aria-hidden="true"><use href="#spire-liten"/></svg>' +
      '<svg class="stor" aria-hidden="true"><use href="#spire-stor"/></svg>' +
      `<img src="${bilde(id)}" alt="" decoding="async"></div>`;
  }
  brett.innerHTML = html;

  function settFase(f, fraBruker) {
    brett.dataset.fase = f;
    tid.value = f;
    tid.style.setProperty('--fyll', (f / 3) * 100 + '%');
    tid.setAttribute('aria-valuetext', FASER[f][0]);
    fasetekst.innerHTML = '<strong>' + FASER[f][1];
    faseMerker.forEach((m) => m.classList.toggle('aktiv', Number(m.dataset.fase) === f));
    if (fraBruker) stoppAvspilling();
  }

  let tidtaker = null;
  let brukerHarStyrt = false;
  function stoppAvspilling() {
    brukerHarStyrt = true;
    clearTimeout(tidtaker);
    tidtaker = null;
  }

  tid.addEventListener('input', () => settFase(Number(tid.value), true));
  faseMerker.forEach((m) => m.addEventListener('click', () => settFase(Number(m.dataset.fase), true)));
  settFase(0, false);

  // Spill av tiden én gang når brettet kommer til syne, uten for dem som har bedt om lite bevegelse.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let f = 0;
    const neste = () => {
      f += 1;
      settFase(f, false);
      if (f < 3) tidtaker = setTimeout(neste, 1700);
    };
    const vakt = new IntersectionObserver((treff) => {
      if (!treff[0].isIntersecting) return;
      vakt.disconnect();
      if (!brukerHarStyrt) tidtaker = setTimeout(neste, 900);
    }, { threshold: 0.45 });
    vakt.observe(brett);
  } else {
    settFase(3, false);
  }

  /* ---------- Klokka ---------- */
  const uker = ukerTilApril();
  document.getElementById('klokke').textContent = uker
    ? `I dag: ${datoTekst()} · Til april 2027: ca. ${uker} uker · Sendeuka er ikke satt`
    : `I dag: ${datoTekst()} · Slipp 01 sendes i april 2027`;

  /* ---------- Sortene i slipp 01 ---------- */
  const igjen = igjenPerSort();
  const totalt = Object.values(igjen).reduce((a, b) => a + b, 0);
  document.getElementById('igjen-totalt').textContent = tall(totalt);

  const serier = document.getElementById('serier');
  serier.innerHTML = Object.entries(SERIER).map(([serie, beskrivelse]) => {
    const sorter = SLIPP.sorter.filter((s) => s.serie === serie);
    const tittelId = 'serie-' + serie.toLowerCase().replace(/\s+/g, '-');
    const span = { 'Scoop': 7, 'Focal Scoop': 2, 'Bon Bon Scoop': 3, 'Hoop Scoop': 2 }[serie];
    return `<section class="serie" style="--span:${span}" aria-labelledby="${tittelId}">
      <div class="serie-hode"><h3 id="${tittelId}">${serie}</h3><p>${beskrivelse}</p></div>
      <ul class="hoder">${sorter.map((s) => `
        <li>
          <img src="${bilde(s.id)}" alt="Blomsterhode av ${serie} ${s.navn}, ${s.farge}." loading="lazy" width="300" height="300">
          <p class="navn">${s.navn}</p>
          <p class="info">${s.farge[0].toUpperCase() + s.farge.slice(1)} · ${tall(igjen[s.id])} plugger igjen</p>
        </li>`).join('')}
      </ul>
    </section>`;
  }).join('');

  /* ---------- Bondeskjema (skisse) ---------- */
  const skjema = document.getElementById('bondeskjema');
  skjema.addEventListener('submit', (e) => {
    e.preventDefault();
    const navn = skjema.elements.navn;
    const feil = document.getElementById('b-navn-feil');
    if (!navn.value.trim()) {
      navn.setAttribute('aria-invalid', 'true');
      feil.textContent = 'Skriv navnet ditt.';
      navn.focus();
      return;
    }
    navn.removeAttribute('aria-invalid');
    feil.textContent = '';
    document.getElementById('bonde-svar').innerHTML =
      `<p class="kvittering">Takk, ${navn.value.trim().replace(/[<>&]/g, '')}. Dette er en skisse, så ingenting ble sendt.</p>`;
  });
})();

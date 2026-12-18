/* Slipp 01: fakta fra eieren. Prisene i øre for å unngå avrundingsfeil. */
const SLIPP = {
  nr: '01',
  navn: 'Scoop',
  art: 'Scabiosa atropurpurea',
  bonde: 'Fjola · Blom i vase',
  bondeFornavn: 'Fjola',
  sendes: 'april 2027',
  sorter: [
    { id: 'banana', navn: 'Banana', serie: 'Scoop', farge: 'lys gul', hex: '#efd97a', antall: 104 },
    { id: 'marshmallow', navn: 'Marshmallow', serie: 'Scoop', farge: 'rosa og hvit', hex: '#d6879f', antall: 208 },
    { id: 'candy', navn: 'Candy', serie: 'Scoop', farge: 'rosa', hex: '#e58cb0', antall: 104 },
    { id: 'lavender', navn: 'Lavender', serie: 'Scoop', farge: 'pastell lavendel', hex: '#bfb0dc', antall: 104 },
    { id: 'raspberry-ripple', navn: 'Raspberry Ripple', serie: 'Scoop', farge: 'klar rød', hex: '#d1293f', antall: 104 },
    { id: 'red-velvet', navn: 'Red Velvet', serie: 'Scoop', farge: 'mørk lilla', hex: '#6a1846', antall: 104 },
    { id: 'sweet-cherry', navn: 'Sweet Cherry', serie: 'Scoop', farge: 'mørk lilla', hex: '#7c1a4a', antall: 104 },
    { id: 'focal-white', navn: 'White', serie: 'Focal Scoop', farge: 'hvit', hex: '#f1eee6', antall: 104 },
    { id: 'focal-popsicle', navn: 'Popsicle', serie: 'Focal Scoop', farge: 'sterk rosa', hex: '#e2368a', antall: 104 },
    { id: 'bonbon-french-vanilla', navn: 'French Vanilla', serie: 'Bon Bon Scoop', farge: 'hvit med rosa skjær', hex: '#f2dfe2', antall: 312 },
    { id: 'bonbon-sweetness', navn: 'Sweetness', serie: 'Bon Bon Scoop', farge: 'lys lavendel', hex: '#cbbde6', antall: 104 },
    { id: 'bonbon-punch', navn: 'Punch', serie: 'Bon Bon Scoop', farge: 'rosa og hvit', hex: '#e493b4', antall: 104 },
    { id: 'hoop-strawberry', navn: 'Strawberry', serie: 'Hoop Scoop', farge: 'rosa og hvit', hex: '#df6a93', antall: 104 },
  ],
};

const SERIER = {
  'Scoop': 'Tette, runde blomsterhoder.',
  'Focal Scoop': 'Den største typen, 8–10 cm.',
  'Bon Bon Scoop': 'Helt fylte, runde som kuler.',
  'Hoop Scoop': 'Tofarget.',
};

const PLUGGPRIS = 7500;
const FRAKT = 7900;
const PAKKER = [
  { n: 3, pris: 22500, rabatt: 0 },
  { n: 6, pris: 42750, rabatt: 5 },
  { n: 12, pris: 81000, rabatt: 10 },
];

const bilde = (id) => `../../assets/scoop/${id}.webp`;
const sortMedId = (id) => SLIPP.sorter.find((s) => s.id === id);

function kr(ore) {
  const helt = ore % 100 === 0;
  return new Intl.NumberFormat('nb-NO', {
    minimumFractionDigits: helt ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(ore / 100) + ' kr';
}

const tall = (n) => new Intl.NumberFormat('nb-NO').format(n);

/* Lagring. Skissen husker brettet og tidligere bestillinger i nettleseren. */
const LAGER = {
  les(nokkel, standard) {
    try {
      const v = localStorage.getItem(nokkel);
      return v ? JSON.parse(v) : standard;
    } catch (e) {
      return standard;
    }
  },
  skriv(nokkel, verdi) {
    try { localStorage.setItem(nokkel, JSON.stringify(verdi)); } catch (e) { /* privat modus: bare i minnet */ }
  },
  fjern(nokkel) {
    try { localStorage.removeItem(nokkel); } catch (e) { /* ingenting å fjerne */ }
  },
};

const NOKKEL_BRETT = 'bk-runde9-d-brett';
const NOKKEL_ORDRER = 'bk-runde9-d-ordrer';

/* Plugger som er bestilt (i denne nettleseren) per sort. */
function bestiltPerSort() {
  const ut = {};
  for (const ordre of LAGER.les(NOKKEL_ORDRER, [])) {
    for (const [id, pakker] of Object.entries(ordre.brett)) {
      for (const [n, antall] of Object.entries(pakker)) ut[id] = (ut[id] || 0) + Number(n) * antall;
    }
  }
  return ut;
}

function igjenPerSort() {
  const bestilt = bestiltPerSort();
  const ut = {};
  for (const s of SLIPP.sorter) ut[s.id] = Math.max(0, s.antall - (bestilt[s.id] || 0));
  return ut;
}

/* Uker fra i dag til 1. april 2027, avrundet. null når april er nådd. */
function ukerTilApril(naa = new Date()) {
  const dager = (new Date(2027, 3, 1) - naa) / 86400000;
  return dager > 0 ? Math.round(dager / 7) : null;
}

const datoTekst = (d = new Date()) =>
  d.toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' });

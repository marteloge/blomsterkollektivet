/* Felles data for slippet og små hjelpere. Prototype: alt ligger i nettleseren. */
const SLIPP = {
  navn: 'Scoop',
  art: 'Scabiosa atropurpurea',
  bonde: 'Fjola · Blom i vase',
  bondeFornavn: 'Fjola',
  sted: 'Jæren',
  instagram: 'blomivase',
  sendes: 'april 2027',
  prisPerPlugg: 75,
  frakt: 79,
  pakker: [
    { n: 3, pris: 225 },
    { n: 6, pris: 427.5, rabatt: '5\u00a0% rabatt' },
    { n: 12, pris: 810, rabatt: '10\u00a0% rabatt' },
  ],
  serier: [
    { navn: 'Scoop', om: 'Tette, runde blomsterhoder.' },
    { navn: 'Focal Scoop', om: 'Den største typen. Hodene blir 8–10 cm.' },
    { navn: 'Bon Bon Scoop', om: 'Helt fylte hoder, formet som kuler.' },
    { navn: 'Hoop Scoop', om: 'Tofargede hoder.' },
  ],
  // farge: brukes på etiketten i brettet når plantene vises som plugger.
  sorter: [
    { id: 'banana', navn: 'Banana', serie: 'Scoop', farge: 'lys gul', antall: 104, hex: '#efdc7a' },
    { id: 'marshmallow', navn: 'Marshmallow', serie: 'Scoop', farge: 'rosa og hvit', antall: 208, hex: '#d65a86', hex2: '#f7eef0' },
    { id: 'candy', navn: 'Candy', serie: 'Scoop', farge: 'rosa', antall: 104, hex: '#ef8cb2' },
    { id: 'lavender', navn: 'Lavender', serie: 'Scoop', farge: 'pastell lavendel', antall: 104, hex: '#c3b1e2' },
    { id: 'raspberry-ripple', navn: 'Raspberry Ripple', serie: 'Scoop', farge: 'klar rød', antall: 104, hex: '#d3233f' },
    { id: 'red-velvet', navn: 'Red Velvet', serie: 'Scoop', farge: 'mørk lilla', antall: 104, hex: '#6a1b3f' },
    { id: 'sweet-cherry', navn: 'Sweet Cherry', serie: 'Scoop', farge: 'mørk lilla', antall: 104, hex: '#7c2350' },
    { id: 'focal-white', navn: 'White', serie: 'Focal Scoop', farge: 'hvit', antall: 104, hex: '#f6f4ee' },
    { id: 'focal-popsicle', navn: 'Popsicle', serie: 'Focal Scoop', farge: 'sterk rosa', antall: 104, hex: '#e7317f' },
    { id: 'bonbon-french-vanilla', navn: 'French Vanilla', serie: 'Bon Bon Scoop', farge: 'hvit med rosa skjær', antall: 312, hex: '#f5dde4' },
    { id: 'bonbon-sweetness', navn: 'Sweetness', serie: 'Bon Bon Scoop', farge: 'lys lavendel', antall: 104, hex: '#d4c6ea' },
    { id: 'bonbon-punch', navn: 'Punch', serie: 'Bon Bon Scoop', farge: 'rosa og hvit', antall: 104, hex: '#e06a9c', hex2: '#f7eef0' },
    { id: 'hoop-strawberry', navn: 'Strawberry', serie: 'Hoop Scoop', farge: 'rosa og hvit', antall: 104, hex: '#cf3f74', hex2: '#f7eef0' },
  ],
};

const BK = {
  bilde: (id) => `../../assets/scoop/${id}.webp`,
  sort: (id) => SLIPP.sorter.find((s) => s.id === id),
  kr(n) {
    const tall = Number.isInteger(n)
      ? n.toLocaleString('nb-NO')
      : n.toLocaleString('nb-NO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${tall} kr`;
  },
  tall: (n) => n.toLocaleString('nb-NO'),
  les(nokkel, standard) {
    try {
      const v = JSON.parse(localStorage.getItem(nokkel));
      return v && typeof v === 'object' ? v : standard;
    } catch {
      return standard;
    }
  },
  skriv(nokkel, verdi) {
    try {
      localStorage.setItem(nokkel, JSON.stringify(verdi));
    } catch {
      /* Privat modus o.l.: prototypen virker videre i minnet. */
    }
  },
  // Plugger som er bestilt og betalt i prototypen, per sort.
  solgt() {
    return BK.les('bk9a-solgt', {});
  },
  ledige(id, solgt = BK.solgt()) {
    return Math.max(0, BK.sort(id).antall - (solgt[id] || 0));
  },
  etikett(s) {
    return s.hex2 ? `linear-gradient(90deg, ${s.hex} 0 55%, ${s.hex2} 55%)` : s.hex;
  },
};

/* Felles data for forsiden og bestillingen. Alt her er fakta fra oppdraget. */
window.BK = (function () {
  var A = '../../assets/';

  var bonder = {
    fjola: {
      id: 'fjola',
      navn: 'Fjola',
      merke: 'Blom i vase',
      sted: 'blomstergård på Jæren',
      insta: 'blomivase',
      bilde: A + 'folk/fjola.jpg',
      alt: 'Fjola bøyer seg over blomstene i åkeren på Jæren i kveldssol.'
    },
    marte: {
      id: 'marte',
      navn: 'Marte',
      merke: 'Blomster i Byen',
      sted: 'byblomstergård i Stavanger',
      insta: 'blomsteribyen',
      bilde: A + 'folk/marte.jpg',
      alt: 'Marte smiler mellom høye skjermplanter i hagen sin i Stavanger.'
    }
  };

  var serier = [
    { id: 'scoop', navn: 'Scoop', om: 'Tette, runde blomsterhoder.' },
    { id: 'focal', navn: 'Focal Scoop', om: 'De største hodene, 8–10 cm.' },
    { id: 'bonbon', navn: 'Bon Bon Scoop', om: 'Helt fylte, formet som en ball.' },
    { id: 'hoop', navn: 'Hoop Scoop', om: 'Tofargede.' }
  ];

  // farge = fargen på rutene i brettet, valgt etter fargebeskrivelsen
  var sorter = [
    { id: 'banana', navn: 'Banana', serie: 'scoop', farge: 'lys gul', hex: '#f1dc6e', antall: 104 },
    { id: 'marshmallow', navn: 'Marshmallow', serie: 'scoop', farge: 'rosa og hvit', hex: '#f5c3d5', antall: 208 },
    { id: 'candy', navn: 'Candy', serie: 'scoop', farge: 'rosa', hex: '#ef8bb4', antall: 104 },
    { id: 'lavender', navn: 'Lavender', serie: 'scoop', farge: 'pastell lavendel', hex: '#c4b3e8', antall: 104 },
    { id: 'raspberry-ripple', navn: 'Raspberry Ripple', serie: 'scoop', farge: 'klar rød', hex: '#e2384f', antall: 104 },
    { id: 'red-velvet', navn: 'Red Velvet', serie: 'scoop', farge: 'mørk lilla', hex: '#9a3a78', antall: 104 },
    { id: 'sweet-cherry', navn: 'Sweet Cherry', serie: 'scoop', farge: 'mørk lilla', hex: '#b24a8c', antall: 104 },
    { id: 'focal-white', navn: 'White', serie: 'focal', farge: 'hvit', hex: '#f3f1e9', antall: 104 },
    { id: 'focal-popsicle', navn: 'Popsicle', serie: 'focal', farge: 'sterk rosa', hex: '#ff4f9a', antall: 104 },
    { id: 'bonbon-french-vanilla', navn: 'French Vanilla', serie: 'bonbon', farge: 'hvit med rosa skjær', hex: '#f7e1e3', antall: 312 },
    { id: 'bonbon-sweetness', navn: 'Sweetness', serie: 'bonbon', farge: 'lys lavendel', hex: '#d7cbf1', antall: 104 },
    { id: 'bonbon-punch', navn: 'Punch', serie: 'bonbon', farge: 'rosa og hvit', hex: '#f39ec0', antall: 104 },
    { id: 'hoop-strawberry', navn: 'Strawberry', serie: 'hoop', farge: 'rosa og hvit', hex: '#e8749b', antall: 104 }
  ];
  sorter.forEach(function (s) {
    s.bilde = A + 'scoop/' + s.id + '.webp';
    s.stilker = A + 'scoop/' + s.id + '-stilker.webp';
  });

  var slipp = {
    nr: '01',
    navn: 'Scoop',
    art: 'Scabiosa atropurpurea',
    bonde: 'fjola',
    sendes: 'april 2027',
    uke: null,
    serier: serier,
    sorter: sorter,
    totalt: sorter.reduce(function (n, s) { return n + s.antall; }, 0)
  };

  var pakker = [
    { n: 3, pris: 225, rabatt: 0 },
    { n: 6, pris: 427.5, rabatt: 5 },
    { n: 12, pris: 810, rabatt: 10 }
  ];

  var tall = new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 2 });
  function kr(x) {
    var hel = Math.round(x * 100) % 100 === 0;
    var f = hel ? tall.format(Math.round(x)) : new Intl.NumberFormat('nb-NO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);
    return f + '\u00a0kr';
  }

  return { A: A, bonder: bonder, slipp: slipp, pakker: pakker, prisPerPlugg: 75, frakt: 79, kr: kr, tall: tall };
})();

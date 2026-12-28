// RUNDE 18: dataene i skissen av plantebiblioteket (bibliotek-ny*.html). Bygger på runde 16, retning 1.
// Lastes både i nettleseren og av lag-bibliotek.js, så alt legges på globalThis.
//
// EKTE: de 13 sortene, fargene, blomsterstørrelsen, seriene, bøndene og droppene er slik den lokale kopien sto
// 2026-12-28 (localhost:9100/store/plantebibliotek, testdata). Arten Scabiosa atropurpurea med levetid «ettarig» er ekte.
// OPPDIKTET (◇ i sidene): arten Scabiosa caucasica og sortene 'Fama White' og 'Salmon Queen', hardførheten, sonen H4,
// vaselivet, høyden, blomstringen og lyset. Feltene er tomme i dag eller finnes ikke.
// 60 og 300 sorter er kopier av de 15 (?antall=60 eller ?antall=300).

(() => {
  const BONDER = {
    byen: { merke: "Blomster i Byen", navn: "Marte", sted: "Stavanger", bilde: "assets/folk/marte.jpg", fokus: "47% 32%", zoom: 1.7 },
    test: { merke: "Testgården", navn: "Test Bonde", sted: "Stavanger" },
  }

  const DROPP = {
    scoop: { navn: "Scoop", bonde: "byen", frist: "31. januar", sendes: "april" },
    kassetest: { navn: "Kassetest vinter", bonde: "test", frist: "28. februar", sendes: "midten av april" },
    varskabiosa: { navn: "Vårskabiosa", bonde: "test", frist: "15. februar", sendes: "april" },
  }

  // Serien er et felt på sorten (plantesort.serie). Her står den bare som navn, ikke som filter.
  const SERIER = {
    scoop: "Scoop", "focal-scoop": "Focal Scoop", "bon-bon-scoop": "Bon Bon Scoop", "hoop-scoop": "Hoop Scoop",
  }

  // ARTENE. Livssyklus og hardførhet ligger på arten, for de er like for alle sortene av en art.
  // levetid er ekte for atropurpurea (felt: planteart.levetid). Resten er oppdiktet.
  const ARTER = {
    "scabiosa-atropurpurea": {
      navn: "Sørgeskabiosa", latinsk: "Scabiosa atropurpurea", levetid: "ettarig",
      hardfor: "halvhardfor", sone: null, opp: false,
      omtale: "Tette, runde blomster på lange stilker. En god snittblomst som blomstrer fra midtsommer til frosten kommer, og som bier og sommerfugler liker.",
      andre: ["skabiosa", "sweet scabious", "pincushion flower"],
    },
    "scabiosa-caucasica": {
      navn: "Kaukasusskabiosa", latinsk: "Scabiosa caucasica", levetid: "flerarig",
      hardfor: "hardfor", sone: "H4", opp: true,
      omtale: "Staude med store, flate blomster i blått og hvitt. Kommer igjen år etter år.",
      andre: ["pincushion flower"],
    },
  }

  const SLEKT = {
    handle: "scabiosa",
    navn: "Scabiosa",
    norsk: "Skabiosa",
    familie: "Caprifoliaceae",
    dropp: [
      { navn: "Scoop", bonde: "byen", apent: true, tekst: "Bestill innen 31. januar. Sendes i april." },
      { navn: "Kassetest vinter", bonde: "test", apent: true, tekst: "Bestill innen 28. februar. Sendes i midten av april." },
      { navn: "Vårskabiosa", bonde: "test", apent: true, tekst: "Bestill innen 15. februar. Sendes i april." },
      { navn: "Testgardens låsetest", bonde: "test", apent: false, tekst: "Kommer snart. Sendes i mai." },
      { navn: "Sommerskabiosa", bonde: "test", apent: false, tekst: "Åpner 10. februar. Sendes i mai." },
    ],
  }

  // [handle, navn, fullt navn, serie, art, farge, fargegrupper (hovedfargen først), blomst cm, bonder [bonde, dropp], bilde, oppdiktet]
  const A = "scabiosa-atropurpurea"
  const EKTE = [
    ["banana-scoop", "Banana", "Banana Scoop", "scoop", A, "lys gul", ["gul"], [6, 7], [["byen", "scoop"], ["test", "kassetest"]]],
    ["bon-bon-scoop-french-vanilla", "French Vanilla", "Bon Bon Scoop French Vanilla", "bon-bon-scoop", A, "hvit med rosa skjær", ["hvit", "rosa"], [6, 7], []],
    ["bon-bon-scoop-punch", "Punch", "Bon Bon Scoop Punch", "bon-bon-scoop", A, "rosa og hvit", ["rosa", "hvit"], [6, 7], [["test", null]]],
    ["bon-bon-scoop-sweetness", "Sweetness", "Bon Bon Scoop Sweetness", "bon-bon-scoop", A, "lys lavendel", ["lilla"], [6, 7], []],
    ["candy-scoop", "Candy", "Candy Scoop", "scoop", A, "rosa", ["rosa"], [6, 7], [["test", "kassetest"]]],
    ["focal-scoop-popsicle", "Popsicle", "Focal Scoop Popsicle", "focal-scoop", A, "sterk rosa", ["rosa"], [8, 10], []],
    ["focal-scoop-white", "White", "Focal Scoop White", "focal-scoop", A, "hvit", ["hvit"], [8, 10], [["byen", "scoop"], ["test", "varskabiosa"]]],
    ["hoop-scoop-strawberry", "Strawberry", "Hoop Scoop Strawberry", "hoop-scoop", A, "rosa og hvit", ["rosa", "hvit"], [6, 6], []],
    ["lavender-scoop", "Lavender", "Lavender Scoop", "scoop", A, "pastell lavendel", ["lilla"], [6, 7], [["test", "kassetest"]]],
    ["marshmallow-scoop", "Marshmallow", "Marshmallow Scoop", "scoop", A, "rosa og hvit", ["rosa", "hvit"], [6, 7], []],
    ["raspberry-ripple-scoop", "Raspberry Ripple", "Raspberry Ripple Scoop", "scoop", A, "klar rød", ["rod"], [6, 7], []],
    ["red-velvet-scoop", "Red Velvet", "Red Velvet Scoop", "scoop", A, "mørk lilla", ["lilla"], [6, 7], [["byen", "scoop"], ["test", "varskabiosa"]]],
    ["sweet-cherry-scoop", "Sweet Cherry", "Sweet Cherry Scoop", "scoop", A, "mørk lilla", ["lilla"], [6, 7], []],
  ]
  // OPPDIKTET: to sorter uten bilde og uten bonde, så slekten har to arter (Martes eksempel).
  const OPPDIKTEDE = [
    ["salmon-queen", "Salmon Queen", "Salmon Queen", null, A, "laksrosa", ["rosa"], [6, 7], []],
    ["fama-white", "Fama White", "Fama White", null, "scabiosa-caucasica", "hvit", ["hvit"], [7, 9], []],
  ]

  // OPPDIKTET per serie (eller art): høyde (cm), blomstring (måned fra og til), vaseliv (dager). Lys er «sol», og «halvskygge» i tillegg for Fama White.
  const OPP = {
    scoop: { hoyde: [60, 80], blomstring: [7, 10], vaseliv: [7, 10] },
    "focal-scoop": { hoyde: [70, 90], blomstring: [7, 10], vaseliv: [8, 12] },
    "bon-bon-scoop": { hoyde: [50, 70], blomstring: [8, 10], vaseliv: [10, 14] },
    "hoop-scoop": { hoyde: [60, 80], blomstring: [7, 10], vaseliv: [7, 10] },
    [A]: { hoyde: [60, 90], blomstring: [7, 10], vaseliv: [7, 10] },
    "scabiosa-caucasica": { hoyde: [50, 70], blomstring: [6, 9], vaseliv: [5, 7] },
  }

  const FARGER = [
    ["hvit", "Hvit", "#FFFFFF"], ["gul", "Gul", "#F2DB73"], ["oransje", "Oransje", "#EE9B4E"], ["rosa", "Rosa", "#F3A1BE"],
    ["rod", "Rød", "#C72C41"], ["lilla", "Lilla", "#9B7FCB"], ["bla", "Blå", "#5B7FD1"], ["gronn", "Grønn", "#8DB36B"],
    ["brun", "Brun", "#8B5A3C"], ["svart", "Svart", "#2A1A22"],
  ]
  const FARGE = Object.fromEntries(FARGER.map(([id, navn, hex]) => [id, { navn, hex }]))
  const MANEDER = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"]

  // FOTO MED BAKGRUNN: slik mange bilder bøndene laster opp, vil se ut (åker, himmel, gress). Plassholdere fra Unsplash
  // (Unsplash-lisensen) som ligger i design/assets (KILDER.md). De viser skabiosa, men ikke disse sortene. fokus er
  // hvor i bildet blomsten står, så den ikke skjæres bort når bildet fyller flisen.
  const FOTO = {
    "sweet-cherry-scoop": ["scabiosa-burgunder", "38% 62%"],
    "hoop-scoop-strawberry": ["scabiosa-rosa-hvit", "55% 35%"],
    "lavender-scoop": ["scabiosa-lavendel", "50% 45%"],
    "bon-bon-scoop-sweetness": ["scabiosa-gress", "50% 42%"],
    "salmon-queen": ["scabiosa-rosa", "55% 55%"],
    "fama-white": ["scabiosa-hvit", "50% 40%"],
  }

  // GALLERIET på sortssiden: bildene sorten har, i rekkefølge, med rollen fra butikken (plantebilde.rolle: stilker,
  // portrett, plante, bukett, plugg, annet). «foto» er sortens eget foto med bakgrunn. Ekstra foto er plassholdere fra
  // assets/foto og viser ikke denne sorten. Sorter som ikke står her, har ett bilde: det flisen viser.
  const GALLERI = {
    "bon-bon-scoop-french-vanilla": ["stilker", "portrett", ["plante", "scabiosa-hvit", "50% 40%"], ["plante", "scabiosa-rosa-hvit", "55% 35%"]],
    "hoop-scoop-strawberry": ["foto", "stilker", "portrett", ["plante", "scabiosa-rosa", "55% 55%"]],
    "sweet-cherry-scoop": ["foto", "stilker", "portrett"],
    "lavender-scoop": ["foto", "stilker", "portrett"],
    "candy-scoop": ["stilker", "portrett"],
  }
  const galleri = (handle, bilde, stilker, foto) => {
    const fra = {
      foto: foto && { url: foto.url, rolle: "plante", fokus: foto.fokus, frilagt: false },
      stilker: stilker && { url: stilker, rolle: "stilker", frilagt: true },
      portrett: bilde && { url: bilde, rolle: "portrett", frilagt: true },
    }
    const valgt = GALLERI[handle] || [foto ? "foto" : stilker ? "stilker" : "portrett"]
    return valgt.map((x) => (Array.isArray(x) ? { url: `assets/foto/${x[1]}.jpg`, rolle: x[0], fokus: x[2], frilagt: false, laant: true } : fra[x])).filter(Boolean)
  }

  const lagSort = (oppdiktet) => ([handle, navn, fullt, serie, art, farge, grupper, cm, dyrkes]) => {
    const o = OPP[serie || art]
    const bonder = dyrkes.map(([bonde, dropp]) => ({ bonde, dropp }))
    const bilde = oppdiktet ? null : `assets/hoder/${handle}.webp`
    const stilker = oppdiktet ? null : `assets/stilker/${handle}.webp`
    const foto = FOTO[handle] ? { url: `assets/foto/${FOTO[handle][0]}.jpg`, fokus: FOTO[handle][1] } : null
    return {
      handle, navn, fullt, serie, art, farge, grupper, cm, oppdiktet, bilde, stilker, foto,
      bilder: galleri(handle, bilde, stilker, foto),
      bonder, bestilles: bonder.some((b) => b.dropp),
      hoyde: o.hoyde, blomstring: o.blomstring, vaseliv: o.vaseliv, lys: art === A ? ["sol"] : ["sol", "halvskygge"],
    }
  }
  const SORTER15 = [...EKTE.map(lagSort(false)), ...OPPDIKTEDE.map(lagSort(true))]

  // ?enart=1 viser slekten slik den er i den lokale kopien: én art, 13 sorter.
  const grunnlag = (enArt) => (enArt ? SORTER15.filter((s) => s.art === A) : SORTER15)

  // 60 og 300 sorter: kopier av de 13 ekte, merket «· 2», «· 3» … Hver ellevte kopi har ikke bilde, og hver sjuende
  // ingen bonde. De to oppdiktede kopieres ikke, ellers ville en av femten kopier mangle bilde.
  const sorter = (antall, enArt = false) => {
    const start = grunnlag(enArt)
    if (antall <= 15) return start
    const mal = start.filter((s) => !s.oppdiktet)
    const ut = [...start]
    for (let i = start.length; i < antall; i++) {
      const m = mal[i % mal.length]
      const nr = Math.floor(i / mal.length) + 1
      const utenBilde = i % 11 === 0
      const bonder = i % 7 === 0 ? [] : m.bonder
      ut.push({
        ...m, handle: `${m.handle}-${nr}`, nr, navn: `${m.navn} · ${nr}`, fullt: `${m.fullt} · ${nr}`,
        bilde: utenBilde ? null : m.bilde, stilker: utenBilde ? null : m.stilker, foto: utenBilde ? null : m.foto,
        bilder: utenBilde ? [] : m.bilder,
        bonder, bestilles: bonder.some((b) => b.dropp),
      })
    }
    return ut
  }

  globalThis.BIB = { BONDER, DROPP, SERIER, ARTER, SLEKT, FARGER, FARGE, MANEDER, SORTER15, sorter }
})()

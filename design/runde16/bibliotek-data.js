// RUNDE 16: dataene i skissene av plantebiblioteket (bibliotek-*.html).
// Lastes både i nettleseren (vanlig <script>) og av lag-bibliotek.js når sidene lages, så alt legges på globalThis.
//
// EKTE: sortene, seriene, fargene, blomsterstørrelsen, egenskapene, bøndene og droppene er slik den lokale kopien
// sto 2026-12-28 (localhost:9100/store/plantebibliotek, testdata). Bildene er kopier fra apps/storefront/public/bibliotek.
// OPPDIKTET: alt under OPPDIKTET nedenfor. Feltene er tomme i dag (høyde, blomstring, lys, bruk «pollinator», «duft»)
// eller finnes ikke (vaseliv). Verdiene er gjetninger for skissen og vises med ◇ i sidene.
// 60 og 300 sorter er kopier av de 13 (?antall=60 eller ?antall=300).

(() => {
  const BONDER = {
    byen: { merke: "Blomster i Byen", navn: "Marte", sted: "Stavanger", bilde: "assets/folk/marte.jpg", fokus: "47% 32%", zoom: 1.7 },
    test: { merke: "Testgården", navn: "Test Bonde", sted: "Stavanger" },
  }

  // Droppene sorten selges i. Fristene og sendingen er de ekte.
  const DROPP = {
    scoop: { navn: "Scoop", bonde: "byen", frist: "31. januar", sendes: "april" },
    kassetest: { navn: "Kassetest vinter", bonde: "test", frist: "28. februar", sendes: "midten av april" },
    varskabiosa: { navn: "Vårskabiosa", bonde: "test", frist: "15. februar", sendes: "april" },
  }

  const SERIER = {
    scoop: { navn: "Scoop", omtale: "Blomster på 6–7 cm." },
    "focal-scoop": { navn: "Focal Scoop", omtale: "De største blomstene, 8–10 cm." },
    "bon-bon-scoop": { navn: "Bon Bon Scoop", omtale: "Helt fylte og kulerunde. Slipper ikke pollen." },
    "hoop-scoop": { navn: "Hoop Scoop", omtale: "Tofargede blomster, 6 cm." },
  }

  const SLEKT = {
    handle: "scabiosa",
    navn: "Scabiosa",
    art: {
      navn: "Sørgeskabiosa",
      latinsk: "Scabiosa atropurpurea",
      andre: ["skabiosa", "sweet scabious", "pincushion flower"],
      familie: "Caprifoliaceae",
      levetid: "Ettårig",
      bruk: ["Snittblomst"],
      omtale: "Tette, runde blomster på lange stilker. En god snittblomst som blomstrer fra midtsommer til frosten kommer, og som bier og sommerfugler liker.",
    },
    // Droppene med scabiosa, som «Hvem selger» på slektssiden viser dem i dag.
    dropp: [
      { navn: "Scoop", bonde: "byen", apent: true, tekst: "Bestill innen 31. januar. Sendes i april." },
      { navn: "Kassetest vinter", bonde: "test", apent: true, tekst: "Bestill innen 28. februar. Sendes i midten av april." },
      { navn: "Vårskabiosa", bonde: "test", apent: true, tekst: "Bestill innen 15. februar. Sendes i april." },
      { navn: "Testgardens låsetest", bonde: "test", apent: false, tekst: "Kommer snart. Sendes i mai." },
      { navn: "Sommerskabiosa", bonde: "test", apent: false, tekst: "Åpner 10. februar. Sendes i mai." },
    ],
  }

  // [handle, navn, serie, farge, fargegrupper, blomst cm, egenskaper, [bonde, dropp eller null]]
  const EKTE = [
    ["banana-scoop", "Banana", "scoop", "lys gul", ["gul"], [6, 7], [], [["byen", "scoop"], ["test", "kassetest"]]],
    ["bon-bon-scoop-french-vanilla", "French Vanilla", "bon-bon-scoop", "hvit med rosa skjær", ["hvit", "rosa"], [6, 7], ["fylt", "pollenfri"], []],
    ["bon-bon-scoop-punch", "Punch", "bon-bon-scoop", "rosa og hvit", ["rosa", "hvit"], [6, 7], ["fylt", "pollenfri"], [["test", null]]],
    ["bon-bon-scoop-sweetness", "Sweetness", "bon-bon-scoop", "lys lavendel", ["lilla"], [6, 7], ["fylt", "pollenfri"], []],
    ["candy-scoop", "Candy", "scoop", "rosa", ["rosa"], [6, 7], [], [["test", "kassetest"]]],
    ["focal-scoop-popsicle", "Popsicle", "focal-scoop", "sterk rosa", ["rosa"], [8, 10], [], []],
    ["focal-scoop-white", "White", "focal-scoop", "hvit", ["hvit"], [8, 10], [], [["byen", "scoop"], ["test", "varskabiosa"]]],
    ["hoop-scoop-strawberry", "Strawberry", "hoop-scoop", "rosa og hvit", ["rosa", "hvit"], [6, 6], ["tofarget"], []],
    ["lavender-scoop", "Lavender", "scoop", "pastell lavendel", ["lilla"], [6, 7], [], [["test", "kassetest"]]],
    ["marshmallow-scoop", "Marshmallow", "scoop", "rosa og hvit", ["rosa", "hvit"], [6, 7], [], []],
    ["raspberry-ripple-scoop", "Raspberry Ripple", "scoop", "klar rød", ["rod"], [6, 7], [], []],
    ["red-velvet-scoop", "Red Velvet", "scoop", "mørk lilla", ["lilla"], [6, 7], [], [["byen", "scoop"], ["test", "varskabiosa"]]],
    ["sweet-cherry-scoop", "Sweet Cherry", "scoop", "mørk lilla", ["lilla"], [6, 7], [], []],
  ]

  // OPPDIKTET, per serie: høyde (cm), blomstring (måned fra og til), vaseliv (dager). Lys er «sol» for alle.
  // Bievennlig er det motsatte av pollenfri. Duft er satt på fire sorter.
  const OPPDIKTET = {
    scoop: { hoyde: [60, 80], blomstring: [7, 10], vaseliv: [7, 10] },
    "focal-scoop": { hoyde: [70, 90], blomstring: [7, 10], vaseliv: [8, 12] },
    "bon-bon-scoop": { hoyde: [50, 70], blomstring: [8, 10], vaseliv: [10, 14] },
    "hoop-scoop": { hoyde: [60, 80], blomstring: [7, 10], vaseliv: [7, 10] },
  }
  const MED_DUFT = ["candy-scoop", "lavender-scoop", "marshmallow-scoop", "sweet-cherry-scoop"]

  // Fargegruppene i den rekkefølgen butikken bruker (FARGEGRUPPER), med fargen på prikken.
  const FARGER = [
    ["hvit", "Hvit", "#FFFFFF"], ["gul", "Gul", "#F2DB73"], ["oransje", "Oransje", "#EE9B4E"], ["rosa", "Rosa", "#F3A1BE"],
    ["rod", "Rød", "#C72C41"], ["lilla", "Lilla", "#9B7FCB"], ["bla", "Blå", "#5B7FD1"], ["gronn", "Grønn", "#8DB36B"],
    ["brun", "Brun", "#8B5A3C"], ["svart", "Svart", "#2A1A22"],
  ]
  const FARGE = Object.fromEntries(FARGER.map(([id, navn, hex]) => [id, { navn, hex }]))

  const MANEDER = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"]

  const lagSort = ([handle, navn, serie, farge, grupper, cm, egenskaper, dyrkes]) => {
    const o = OPPDIKTET[serie]
    const bonder = dyrkes.map(([bonde, dropp]) => ({ bonde, dropp }))
    return {
      // Det fulle navnet står slik i biblioteket: «Banana Scoop», «Bon Bon Scoop Punch», «Focal Scoop White».
      handle, navn, fullt: serie === "scoop" ? `${navn} Scoop` : `${SERIER[serie].navn} ${navn}`,
      serie, farge, grupper, cm, egenskaper,
      bilde: `assets/hoder/${handle}.webp`, stilker: `assets/stilker/${handle}.webp`,
      bonder,
      bestilles: bonder.some((b) => b.dropp),
      // Oppdiktet:
      hoyde: o.hoyde, blomstring: o.blomstring, vaseliv: o.vaseliv, lys: ["sol"],
      bie: !egenskaper.includes("pollenfri"), duft: MED_DUFT.includes(handle),
    }
  }
  const SORTER13 = EKTE.map(lagSort)

  // 60 og 300 sorter: kopier av de 13, merket «· 2», «· 3» … Hver ellevte kopi har ikke bilde, og hver sjuende kopi
  // har ingen bonde, så det synes hvordan de ser ut i mengden.
  const sorter = (antall) => {
    if (antall <= 13) {
      return SORTER13
    }
    const ut = [...SORTER13]
    for (let i = 13; i < antall; i++) {
      const mal = SORTER13[i % 13]
      const nr = Math.floor(i / 13) + 1
      const utenBilde = i % 11 === 0
      const utenBonde = i % 7 === 0
      const bonder = utenBonde ? [] : mal.bonder
      ut.push({
        ...mal,
        handle: `${mal.handle}-${nr}`,
        mal: mal.handle,
        nr,
        navn: `${mal.navn} · ${nr}`,
        fullt: `${mal.fullt} · ${nr}`,
        bilde: utenBilde ? null : mal.bilde,
        stilker: utenBilde ? null : mal.stilker,
        bonder,
        bestilles: bonder.some((b) => b.dropp),
      })
    }
    return ut
  }

  globalThis.BIB = { BONDER, DROPP, SERIER, SLEKT, FARGER, FARGE, MANEDER, SORTER13, sorter }
})()

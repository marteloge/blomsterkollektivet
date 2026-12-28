// RUNDE 17: droppene i skissen av «Alle dropp» (dropp-ny.html).
// Lastes både i nettleseren (vanlig <script>) og av dropp-ny-lag.js når siden lages, så alt legges på globalThis.
//
// EKTE: Scoop (navn, bonde, ingress, frist 31. januar, sendes april 2027, toppbildet laget med KI), bøndene
// Blomster i Byen (Stavanger) og Blom i Vase (Klepp), og alle bildene (kopier fra apps/storefront/public).
// Fargene på skabiosaene er fargegruppene i den lokale kopien (som i runde 16).
// OPPDIKTET (◇): de andre droppene, de åtte andre bøndene, og sending (post, henting eller begge) per dropp, som ikke finnes
// på droppet i dag. «I dag» er låst til 28. desember 2026, så tallene står stille.
// KATEGORIENE regnes ut fra sortene, som butikken kan gjøre fra plantebiblioteket: livssyklusen (planteart.levetid), bruken
// (planteart.bruk), blomsten (planteslekt) og fargen (plantesort.fargegrupper). Artene under er ekte, men verdiene for bruk er
// satt for skissen. Stauder bruker de samme bildene som kaukasusskabiosa og fjellkornblomst (◇), som i runde 18.
// Stemorsblomst, revebjelle og petunia har ikke bilder i butikken, så de står som tekst i kortet, slik butikken gjør i dag.

(() => {
  const I_DAG = new Date("2026-12-28T12:00:00")

  const BONDER = {
    byen: { merke: "Blomster i Byen", sted: "Stavanger", bilde: "assets/folk/marte.jpg", fokus: "47% 32%", zoom: 1.7 },
    vase: { merke: "Blom i Vase", sted: "Klepp" },
    engen: { merke: "Engen blomster", sted: "Bergen", opp: true },
    lia: { merke: "Lia gård", sted: "Tønsberg", opp: true },
    hagestua: { merke: "Hagestua", sted: "Hamar", opp: true },
    solsiden: { merke: "Solsiden", sted: "Trondheim", opp: true },
    fjord: { merke: "Fjordblomst", sted: "Ålesund", opp: true },
    nordlys: { merke: "Nordlys hage", sted: "Tromsø", opp: true },
    sor: { merke: "Sørlandsblomst", sted: "Kristiansand", opp: true },
    byhagen: { merke: "Byhagen", sted: "Oslo", opp: true },
  }

  // Stedene på kartet: punktet for stedet. I butikken kommer punktet fra bondepunkt (modulen kart), som bondekartet bruker.
  const STEDER = {
    Stavanger: [58.97, 5.733], Klepp: [58.775, 5.63], Bergen: [60.392, 5.324], Tønsberg: [59.267, 10.407],
    Hamar: [60.795, 11.068], Trondheim: [63.43, 10.395], Ålesund: [62.472, 6.155], Tromsø: [69.649, 18.956],
    Kristiansand: [58.146, 7.996], Oslo: [59.913, 10.752],
  }

  // Livssyklusen, med de samme ordene som runde 18. «flerarig» heter Staude.
  const LIVSSYKLUS = [["ettarig", "Ettårig"], ["toarig", "Toårig"], ["flerarig", "Staude"]]
  // Bruken: verdiene i BRUK (plantebiblioteket), med ord for den som skal velge.
  const BRUK = [["snittblomst", "Snittblomst"], ["torkeblomst", "Tørkeblomst"], ["bed", "Til bed"], ["krukke", "Til krukke"], ["pollinator", "Bievennlig"], ["spiselig", "Spiselig"]]
  const SLEKTER = {
    skabiosa: "Skabiosa", kornblomst: "Kornblomst", ringblomst: "Ringblomst", kosmos: "Kosmos", zinnia: "Zinnia",
    stemorsblomst: "Stemorsblomst", revebjelle: "Revebjelle", petunia: "Petunia",
    aster: "Aster", knautia: "Knautia", nigella: "Nigella", solhatt: "Solhatt",
  }
  // Artene: slekt, levetid og bruk. Bruken er satt for skissen.
  const ARTER = {
    atropurpurea: ["skabiosa", "ettarig", ["snittblomst", "pollinator"]],
    caucasica: ["skabiosa", "flerarig", ["snittblomst", "bed", "pollinator"]],
    cyanus: ["kornblomst", "ettarig", ["snittblomst", "torkeblomst", "spiselig"]],
    montana: ["kornblomst", "flerarig", ["bed", "pollinator"]],
    calendula: ["ringblomst", "ettarig", ["bed", "krukke", "spiselig"]],
    cosmos: ["kosmos", "ettarig", ["snittblomst", "pollinator"]],
    zinnia: ["zinnia", "ettarig", ["snittblomst", "krukke"]],
    viola: ["stemorsblomst", "toarig", ["bed", "krukke", "spiselig"]],
    digitalis: ["revebjelle", "toarig", ["bed", "pollinator"]],
    petunia: ["petunia", "ettarig", ["krukke"]],
    // Bare i prøven med 30 sorter (?sorter=30).
    callistephus: ["aster", "ettarig", ["snittblomst"]],
    knautia: ["knautia", "flerarig", ["snittblomst", "pollinator"]],
    nigella: ["nigella", "ettarig", ["snittblomst", "torkeblomst"]],
    rudbeckia: ["solhatt", "flerarig", ["bed", "pollinator"]],
  }

  // Blomsterhodene: fil (null: ingen bilde), navn, fargegrupper og art.
  const HODER = {
    banana: ["banana-scoop", "Banana", ["gul"], "atropurpurea"],
    vanilla: ["bon-bon-scoop-french-vanilla", "French Vanilla", ["hvit", "rosa"], "atropurpurea"],
    punch: ["bon-bon-scoop-punch", "Punch", ["rosa", "hvit"], "atropurpurea"],
    sweetness: ["bon-bon-scoop-sweetness", "Sweetness", ["lilla"], "atropurpurea"],
    candy: ["candy-scoop", "Candy", ["rosa"], "atropurpurea"],
    popsicle: ["focal-scoop-popsicle", "Popsicle", ["rosa"], "atropurpurea"],
    white: ["focal-scoop-white", "White", ["hvit"], "atropurpurea"],
    strawberry: ["hoop-scoop-strawberry", "Strawberry", ["rosa", "hvit"], "atropurpurea"],
    lavender: ["lavender-scoop", "Lavender", ["lilla"], "atropurpurea"],
    marshmallow: ["marshmallow-scoop", "Marshmallow", ["rosa", "hvit"], "atropurpurea"],
    raspberry: ["raspberry-ripple-scoop", "Raspberry Ripple", ["rod"], "atropurpurea"],
    velvet: ["red-velvet-scoop", "Red Velvet", ["lilla"], "atropurpurea"],
    cherry: ["sweet-cherry-scoop", "Sweet Cherry", ["lilla"], "atropurpurea"],
    kornblomst: ["kornblomst", "Kornblomst", ["bla"], "cyanus"],
    ringblomst: ["ringblomst", "Ringblomst", ["oransje"], "calendula"],
    kosmos: ["sensation", "Kosmos Sensation", ["rosa"], "cosmos"],
    zinnia: ["zinnia-korall", "Zinnia", ["oransje"], "zinnia"],
    stemors: [null, "Stemorsblomst Frizzle Sizzle", ["gul", "lilla"], "viola"],
    stemors2: [null, "Stemorsblomst Lilac Shades", ["lilla"], "viola"],
    revebjelle: [null, "Revebjelle Dalmatian Peach", ["rosa"], "digitalis"],
    petunia: [null, "Petunia Night Sky", ["lilla"], "petunia"],
    petunia2: [null, "Petunia Tidal Wave Red", ["rod"], "petunia"],
    // Bare i prøven med 30 sorter (?sorter=30). Bildene er fra design/assets/blomst, navnene på sortene er diktet opp.
    asterlilla: ["asters-lilla", "Aster Lilla Prinsesse", ["lilla"], "callistephus"],
    asterrod: ["asters-rod", "Aster Rød Prinsesse", ["rod"], "callistephus"],
    fama: ["fama", "Fama Deep Blue", ["lilla"], "caucasica"],
    knautia: ["knautia", "Knautia Mars Midget", ["rod"], "knautia"],
    nigella: ["nigella", "Nigella Miss Jekyll", ["bla"], "nigella"],
    purity: ["purity", "Kosmos Purity", ["hvit"], "cosmos"],
    solhatt: ["solhatt", "Solhatt Prairie Sun", ["gul"], "rudbeckia"],
    zinniaq: ["zinnia-queen", "Zinnia Queen Red Lime", ["rod"], "zinnia"],
  }
  // I stauder er skabiosaen kaukasusskabiosa og kornblomsten fjellkornblomst (◇, samme bilder).
  const STAUDE = { atropurpurea: "caucasica", cyanus: "montana" }
  const SCOOP = ["banana", "white", "velvet", "lavender", "candy", "punch", "cherry", "marshmallow", "raspberry", "vanilla", "sweetness", "popsicle", "strawberry"]

  const FARGER = [
    ["hvit", "Hvit", "#FFFFFF"], ["gul", "Gul", "#F2DB73"], ["oransje", "Oransje", "#EE9B4E"], ["rosa", "Rosa", "#F3A1BE"],
    ["rod", "Rød", "#C72C41"], ["lilla", "Lilla", "#9B7FCB"], ["bla", "Blå", "#5B7FD1"],
  ]
  // Filteret. Et dropp som kan både sendes og hentes, treffer begge valgene.
  const SENDING = [["post", "Sendes"], ["henting", "Hentes"]]

  // [id, navn, bønder, status, frist eller åpner (ISO), måned, ingress, hoder, levering, «staude» når skabiosa og kornblomst er stauder, toppbilde]
  // levering: «post» (bare sending), «henting» (bare henting) eller «begge». Feltet finnes ikke i dag (◇).
  const RADER = [
    ["scoop", "Scoop", ["byen"], "apent", "2027-01-31", "April 2027", "Skabiosa med tette, runde blomster på lange stilker.", SCOOP, "post", "ettarig", "scoop.webp"],
    ["sommer", "Sommerblomster til snitt", ["vase"], "apent", "2027-02-14", "Mai 2027", "Zinnia, kosmos, kornblomst og ringblomst. Blomstrer hele sommeren.", ["zinnia", "kosmos", "kornblomst", "ringblomst"], "begge", "ettarig", "bukett-kosmos.jpg"],
    ["rogaland", "Rogalandsbrettet", ["byen", "vase"], "apent", "2027-02-28", "Mai 2027", "Skabiosa fra Stavanger og sommerblomster fra Klepp i samme pakke.", ["velvet", "cherry", "zinnia", "raspberry", "kosmos", "kornblomst"], "post", "ettarig"],
    ["sommerskabiosa", "Sommerskabiosa", ["byen"], "kommer", "2027-02-11", "Juni 2027", "Focal Scoop og Hoop Scoop, til sensommeren.", ["popsicle", "strawberry", "marshmallow"], "begge", "ettarig"],
    ["kosmos", "Kosmos og kornblomst", ["vase"], "kommer", null, "Juni 2027", "Lette, luftige blomster til bukett og bed.", ["kosmos", "kornblomst"], "henting", "ettarig"],
    ["stauder", "Stauder til bedet", ["hagestua"], "apent", "2027-02-07", "Mai 2027", "Flerårige som kommer igjen hvert år. Plantes én gang.", ["lavender", "kornblomst", "sweetness"], "post", "staude", "georginer.jpg"],
    ["bryllup", "Hvite blomster til bryllup", ["engen"], "apent", "2027-01-24", "April 2027", "Hvitt og kremhvitt til bryllup i juli og august.", ["white", "vanilla", "marshmallow"], "begge", "ettarig", "hage-sti.jpg"],
    ["rosa", "Rosa drøm", ["lia"], "apent", "2027-02-20", "Mai 2027", "Fem rosa sorter som står fint sammen i vase.", ["candy", "sweetness", "strawberry", "kosmos", "punch"], "post", "ettarig", "prove/scabiosa-rosa.jpg"],
    ["nybegynner", "Snittbed for nybegynnere", ["byhagen"], "apent", "2027-03-05", "Mai 2027", "Sorter som tåler litt av hvert. God start for den som aldri har dyrket snittblomster.", ["zinnia", "ringblomst", "kosmos", "kornblomst", "banana"], "henting", "ettarig", "prove/marked.jpg"],
    ["nordlige", "Nordlige stauder", ["nordlys"], "apent", "2027-03-15", "Juni 2027", "Herdige stauder som klarer vinteren i nord.", ["kornblomst", "lavender", "white"], "post", "staude", "prove/plugg-hender.jpg"],
    ["morke", "Mørke skabiosa", ["fjord"], "apent", "2027-02-02", "April 2027", "Mørk lilla og vinrød. Står lenge i vase.", ["velvet", "cherry", "raspberry"], "post", "ettarig", "prove/scabiosa-burgunder.jpg"],
    ["toarige", "Stemorsblomst og revebjelle", ["sor"], "apent", "2027-03-01", "August 2027", "Toårige: plantes i sommer, blomstrer neste vår.", ["stemors", "stemors2", "revebjelle"], "begge", "toarig"],
    ["oransje", "Oransje sommer", ["solsiden"], "kommer", "2027-02-15", "Juni 2027", "Zinnia og ringblomst i varme farger.", ["zinnia", "ringblomst"], "post", "ettarig"],
    ["staudebrett", "Staudebrettet", ["lia"], "kommer", "2027-03-01", "Juni 2027", "Ett brett med stauder til et nytt bed.", ["lavender", "popsicle", "kornblomst"], "begge", "staude"],
    ["blatt", "Blått og hvitt", ["engen"], "kommer", null, "Juni 2027", "Kornblomst med hvit og kremhvit skabiosa.", ["kornblomst", "white", "vanilla"], "henting", "ettarig"],
    ["alle", "Skabiosa i alle farger", ["hagestua"], "kommer", "2027-02-20", "Mai 2027", "Alle de tretten Scoop-sortene.", SCOOP, "post", "ettarig"],
    ["sene", "Sene stauder", ["nordlys"], "kommer", null, "Juli 2027", "Stauder som blomstrer når sommerblomstene er ferdige.", ["lavender", "sweetness"], "post", "staude"],
    ["oslokosmos", "Kosmos fra Oslo", ["byhagen"], "kommer", "2027-03-10", "Juni 2027", "Høy kosmos til snitt.", ["kosmos", "candy"], "henting", "ettarig"],
    ["sorlandet", "Petunia og ringblomst til krukker", ["sor"], "kommer", null, "Mai 2027", "Til krukker og balkongkasser i full sol.", ["petunia", "petunia2", "ringblomst", "zinnia"], "post", "ettarig"],
    ["fjordstauder", "Fjordstauder", ["fjord"], "kommer", "2027-03-20", "Juli 2027", "Stauder som tåler vind og regn.", ["kornblomst", "lavender", "white", "sweetness"], "henting", "staude"],
  ]

  const MANEDER = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"]
  const dato = (iso) => {
    const d = new Date(`${iso}T12:00:00`)
    return `${d.getDate()}. ${MANEDER[d.getMonth()]}`
  }
  const dagerTil = (iso) => Math.round((new Date(`${iso}T12:00:00`) - I_DAG) / 86400000)

  // Kategoriene regnes ut fra sortene: et dropp treffer en kategori når minst én sort gjør det.
  const lag = ([id, navn, bonder, status, nar, sendes, ingress, hodenokler, levering, type, topp]) => {
    const hoder = hodenokler.map((k) => {
      const [fil, hnavn, farger, art0] = HODER[k]
      const art = type === "staude" ? STAUDE[art0] ?? art0 : art0
      return { src: fil ? `assets/hoder/${fil}.webp` : null, navn: hnavn, farger, art }
    })
    const alle = (fn) => [...new Set(hoder.flatMap(fn))]
    return {
      id, navn, bonder, status, sendes, ingress, levering,
      post: levering !== "henting",
      henting: levering !== "post",
      frist: status === "apent" ? nar : null,
      apner: status === "kommer" ? nar : null,
      hoder,
      livssyklus: alle((h) => [ARTER[h.art][1]]),
      bruk: alle((h) => ARTER[h.art][2]),
      slekter: alle((h) => [ARTER[h.art][0]]),
      farger: alle((h) => h.farger),
      topp: topp ? `assets/${topp.includes("/") ? topp : `topp/${topp}`}` : null,
      // Fargen bak teksten, regnet ut fra bildet av kortfarger.py (dropp-ny-farger.js). I butikken lagret på droppet.
      farge: topp ? globalThis.KORTFARGER?.[topp.split("/").pop()]?.farge ?? null : null,
      ki: id === "scoop",
      // Toppbildet er ekte bare for Scoop. De andre er bilder fra forsiden, lånt for skissen.
      toppOpp: Boolean(topp) && id !== "scoop",
    }
  }
  const ALLE = RADER.map(lag)
  const finn = (id) => ALLE.find((d) => d.id === id)

  // Lappen sier hvor mye det haster, med tekstene fra dropp.kort og dropp.sluttsalg.
  const lapp = (d) => {
    if (d.status === "stengt") return "Stengt"
    if (d.fase === "sluttsalg") return `Sluttsalg, ${d.sluttDager} dager igjen`
    if (d.status === "apent") {
      const n = dagerTil(d.frist)
      return n === 0 ? "Siste dag" : n === 1 ? "1 dag igjen" : `${n} dager igjen`
    }
    if (!d.apner) return "Kommer"
    const n = dagerTil(d.apner)
    return n === 1 ? "Åpner om 1 dag" : `Åpner om ${n} dager`
  }

  // De åpne først, det som haster mest først. Så de som kommer, og til slutt de som har stengt.
  const rang = { apent: 0, kommer: 1, stengt: 2 }
  const ordne = (liste) => [...liste].sort((a, b) =>
    rang[a.status] - rang[b.status]
    || (a.fase === "sluttsalg" ? -1 : 0) - (b.fase === "sluttsalg" ? -1 : 0)
    || (a.frist ?? a.apner ?? "9999").localeCompare(b.frist ?? b.apner ?? "9999"))

  // Tilstandene. «flere» viser 5 eller 20 dropp (?antall=). «tomt» er 20 dropp med filtre som ikke gir treff.
  // «kommer»: ingen er åpne, og det neste åpner om 12 dager.
  const scoopSlutt = { ...finn("scoop"), frist: "2026-12-20", fase: "sluttsalg", sluttDager: 2, stenger: "30. desember" }
  const stengt = {
    ...lag(["vaarskabiosa", "Vårskabiosa", ["vase"], "stengt", null, "April 2027", "Tidlig skabiosa til mai og juni.", ["banana", "white", "candy"], "henting", "ettarig"]),
  }
  // apne (2, 3, 4 eller 7): så mange åpne under toppen, pluss det i toppen, og de som kommer blant de fem første.
  // sorter = 30: det første droppet under toppen får 30 sorter, for å se hva hodene og baksiden gjør med mange.
  const MANGE = Object.keys(HODER)
  const droppene = (tilstand, antall, apne = 0, sorter = 0) => {
    const liste = droppeneUten(tilstand, antall, apne)
    if (sorter !== 30 || liste.length < 2) return liste
    const rad = RADER.find((r) => r[0] === liste[1].id)
    return liste.map((d, i) => (i === 1 ? { ...lag([...rad.slice(0, 7), MANGE.slice(0, 30), ...rad.slice(8)]), ...(d.fase ? { fase: d.fase } : {}) } : d))
  }
  const droppeneUten = (tilstand, antall, apne = 0) => {
    if (apne && tilstand === "flere") {
      const apneListe = ordne(ALLE.filter((d) => d.status === "apent")).slice(0, apne + 1)
      return ordne([...apneListe, ...ALLE.slice(0, 5).filter((d) => d.status === "kommer")])
    }
    if (tilstand === "ett") return [finn("scoop")]
    if (tilstand === "ingen") return []
    if (tilstand === "sluttsalg") return ordne([scoopSlutt, finn("sommer"), finn("sommerskabiosa"), stengt])
    if (tilstand === "kommer") return ordne([{ ...finn("scoop"), status: "kommer", frist: null, apner: "2027-01-09" }, finn("sommerskabiosa"), finn("kosmos"), finn("staudebrett")])
    return ordne(antall === 20 || tilstand === "tomt" ? ALLE : ALLE.slice(0, 5))
  }

  globalThis.DROPPDATA = { BONDER, STEDER, FARGER, LIVSSYKLUS, BRUK, SLEKTER, SENDING, droppene, lapp, dato, dagerTil }
})()

// RUNDE 17: droppene i skissen av «Alle dropp» (dropp-ny.html).
// Lastes både i nettleseren (vanlig <script>) og av dropp-ny-lag.js når siden lages, så alt legges på globalThis.
//
// EKTE: Scoop (navn, bonde, ingress, frist 31. januar, sendes april 2027, toppbildet laget med KI), bøndene
// Blomster i Byen (Stavanger) og Blom i Vase (Klepp), og alle bildene (kopier fra apps/storefront/public).
// Fargene på skabiosaene er fargegruppene i den lokale kopien (som i runde 16).
// OPPDIKTET (◇): de andre droppene, de åtte andre bøndene, sending (post eller henting) og type (ettårig, staude, toårig)
// per dropp. Sending og type finnes ikke på droppet i dag. «I dag» er låst til 28. desember 2026, så tallene står stille.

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

  // Blomsterhodene: fil, navn og fargegrupper.
  const HODER = {
    banana: ["banana-scoop", "Banana", ["gul"]],
    vanilla: ["bon-bon-scoop-french-vanilla", "French Vanilla", ["hvit", "rosa"]],
    punch: ["bon-bon-scoop-punch", "Punch", ["rosa", "hvit"]],
    sweetness: ["bon-bon-scoop-sweetness", "Sweetness", ["lilla"]],
    candy: ["candy-scoop", "Candy", ["rosa"]],
    popsicle: ["focal-scoop-popsicle", "Popsicle", ["rosa"]],
    white: ["focal-scoop-white", "White", ["hvit"]],
    strawberry: ["hoop-scoop-strawberry", "Strawberry", ["rosa", "hvit"]],
    lavender: ["lavender-scoop", "Lavender", ["lilla"]],
    marshmallow: ["marshmallow-scoop", "Marshmallow", ["rosa", "hvit"]],
    raspberry: ["raspberry-ripple-scoop", "Raspberry Ripple", ["rod"]],
    velvet: ["red-velvet-scoop", "Red Velvet", ["lilla"]],
    cherry: ["sweet-cherry-scoop", "Sweet Cherry", ["lilla"]],
    kornblomst: ["kornblomst", "Kornblomst", ["bla"]],
    ringblomst: ["ringblomst", "Ringblomst", ["oransje"]],
    kosmos: ["sensation", "Kosmos Sensation", ["rosa"]],
    zinnia: ["zinnia-korall", "Zinnia", ["oransje"]],
  }
  const SCOOP = ["banana", "white", "velvet", "lavender", "candy", "punch", "cherry", "marshmallow", "raspberry", "vanilla", "sweetness", "popsicle", "strawberry"]

  const FARGER = [
    ["hvit", "Hvit", "#FFFFFF"], ["gul", "Gul", "#F2DB73"], ["oransje", "Oransje", "#EE9B4E"], ["rosa", "Rosa", "#F3A1BE"],
    ["rod", "Rød", "#C72C41"], ["lilla", "Lilla", "#9B7FCB"], ["bla", "Blå", "#5B7FD1"],
  ]
  const TYPER = [["ettarig", "Sommerblomster"], ["staude", "Stauder"], ["toarig", "Toårige"]]
  // Filteret. Et dropp som kan både sendes og hentes, treffer begge valgene.
  const SENDING = [["post", "Sendes i posten"], ["henting", "Kan hentes"]]

  // [id, navn, bønder, status, frist eller åpner (ISO), måned, ingress, hoder, levering, type, toppbilde]
  // levering: «post» (bare sending), «henting» (bare henting) eller «begge». Feltet finnes ikke i dag (◇).
  const RADER = [
    ["scoop", "Scoop", ["byen"], "apent", "2027-01-31", "April 2027", "Skabiosa med tette, runde blomster på lange stilker.", SCOOP, "post", "ettarig", "scoop.webp"],
    ["sommer", "Sommerblomster til snitt", ["vase"], "apent", "2027-02-14", "Mai 2027", "Zinnia, kosmos, kornblomst og ringblomst. Blomstrer hele sommeren.", ["zinnia", "kosmos", "kornblomst", "ringblomst"], "begge", "ettarig", "bukett-kosmos.jpg"],
    ["rogaland", "Rogalandsbrettet", ["byen", "vase"], "apent", "2027-02-28", "Mai 2027", "Skabiosa fra Stavanger og sommerblomster fra Klepp i samme pakke.", ["velvet", "cherry", "zinnia", "raspberry", "kosmos", "kornblomst"], "post", "ettarig"],
    ["sommerskabiosa", "Sommerskabiosa", ["byen"], "kommer", "2027-02-11", "Juni 2027", "Focal Scoop og Hoop Scoop, til sensommeren.", ["popsicle", "strawberry", "marshmallow"], "begge", "ettarig"],
    ["kosmos", "Kosmos og kornblomst", ["vase"], "kommer", null, "Juni 2027", "Lette, luftige blomster til bukett og bed.", ["kosmos", "kornblomst"], "henting", "ettarig"],
    ["stauder", "Stauder til bedet", ["hagestua"], "apent", "2027-02-07", "Mai 2027", "Flerårige som kommer igjen hvert år. Plantes én gang.", ["lavender", "kornblomst", "sweetness"], "post", "staude"],
    ["bryllup", "Hvite blomster til bryllup", ["engen"], "apent", "2027-01-24", "April 2027", "Hvitt og kremhvitt til bryllup i juli og august.", ["white", "vanilla", "marshmallow"], "begge", "ettarig", "hage-sti.jpg"],
    ["rosa", "Rosa drøm", ["lia"], "apent", "2027-02-20", "Mai 2027", "Fem rosa sorter som står fint sammen i vase.", ["candy", "sweetness", "strawberry", "kosmos", "punch"], "post", "ettarig"],
    ["nybegynner", "Snittbed for nybegynnere", ["byhagen"], "apent", "2027-03-05", "Mai 2027", "Sorter som tåler litt av hvert. God start for den som aldri har dyrket snittblomster.", ["zinnia", "ringblomst", "kosmos", "kornblomst", "banana"], "henting", "ettarig"],
    ["nordlige", "Nordlige stauder", ["nordlys"], "apent", "2027-03-15", "Juni 2027", "Herdige stauder som klarer vinteren i nord.", ["kornblomst", "lavender", "white"], "post", "staude"],
    ["morke", "Mørke skabiosa", ["fjord"], "apent", "2027-02-02", "April 2027", "Mørk lilla og vinrød. Står lenge i vase.", ["velvet", "cherry", "raspberry"], "post", "ettarig"],
    ["toarige", "Toårige til neste år", ["sor"], "apent", "2027-03-01", "August 2027", "Plantes i sommer, blomstrer neste vår.", ["punch", "candy", "white"], "begge", "toarig"],
    ["oransje", "Oransje sommer", ["solsiden"], "kommer", "2027-02-15", "Juni 2027", "Zinnia og ringblomst i varme farger.", ["zinnia", "ringblomst"], "post", "ettarig"],
    ["staudebrett", "Staudebrettet", ["lia"], "kommer", "2027-03-01", "Juni 2027", "Ett brett med stauder til et nytt bed.", ["lavender", "popsicle", "kornblomst"], "begge", "staude"],
    ["blatt", "Blått og hvitt", ["engen"], "kommer", null, "Juni 2027", "Kornblomst med hvit og kremhvit skabiosa.", ["kornblomst", "white", "vanilla"], "henting", "ettarig"],
    ["alle", "Skabiosa i alle farger", ["hagestua"], "kommer", "2027-02-20", "Mai 2027", "Alle de tretten Scoop-sortene.", SCOOP, "post", "ettarig"],
    ["sene", "Sene stauder", ["nordlys"], "kommer", null, "Juli 2027", "Stauder som blomstrer når sommerblomstene er ferdige.", ["lavender", "sweetness"], "post", "staude"],
    ["oslokosmos", "Kosmos fra Oslo", ["byhagen"], "kommer", "2027-03-10", "Juni 2027", "Høy kosmos til snitt.", ["kosmos", "candy"], "henting", "ettarig"],
    ["sorlandet", "Sørlandsbrettet", ["sor"], "kommer", null, "Mai 2027", "Sommerblomster fra Kristiansand.", ["ringblomst", "zinnia", "banana", "candy"], "post", "ettarig"],
    ["fjordstauder", "Fjordstauder", ["fjord"], "kommer", "2027-03-20", "Juli 2027", "Stauder som tåler vind og regn.", ["kornblomst", "lavender", "white", "sweetness"], "henting", "staude"],
  ]

  const MANEDER = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"]
  const dato = (iso) => {
    const d = new Date(`${iso}T12:00:00`)
    return `${d.getDate()}. ${MANEDER[d.getMonth()]}`
  }
  const dagerTil = (iso) => Math.round((new Date(`${iso}T12:00:00`) - I_DAG) / 86400000)

  const lag = ([id, navn, bonder, status, nar, sendes, ingress, hoder, levering, type, topp]) => ({
    id, navn, bonder, status, sendes, ingress, levering, type,
    post: levering !== "henting",
    henting: levering !== "post",
    frist: status === "apent" ? nar : null,
    apner: status === "kommer" ? nar : null,
    hoder: hoder.map((k) => ({ src: `assets/hoder/${HODER[k][0]}.webp`, navn: HODER[k][1], farger: HODER[k][2] })),
    topp: topp ? `assets/topp/${topp}` : null,
    ki: id === "scoop",
    // Toppbildet er ekte bare for Scoop. De andre er bilder fra forsiden, lånt for skissen.
    toppOpp: Boolean(topp) && id !== "scoop",
  })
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
  const droppene = (tilstand, antall) => {
    if (tilstand === "ett") return [finn("scoop")]
    if (tilstand === "ingen") return []
    if (tilstand === "sluttsalg") return ordne([scoopSlutt, finn("sommer"), finn("sommerskabiosa"), stengt])
    if (tilstand === "kommer") return ordne([{ ...finn("scoop"), status: "kommer", frist: null, apner: "2027-01-09" }, finn("sommerskabiosa"), finn("kosmos"), finn("staudebrett")])
    return ordne(antall === 20 || tilstand === "tomt" ? ALLE : ALLE.slice(0, 5))
  }

  globalThis.DROPPDATA = { BONDER, FARGER, TYPER, SENDING, droppene, lapp, dato, dagerTil }
})()

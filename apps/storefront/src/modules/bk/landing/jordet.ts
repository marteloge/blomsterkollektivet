// PÅ BLOMSTERJORDET: tegningene i toppen på siden for bønder (Marte 2026-12-30: «andre illustrasjoner på "for bønder"
// siden»). Strektegningene ligger i public/blaatrykk/jordet/, to sett på seksten. Hvert sett under er ett forslag til
// toppen: hvilke tegninger som står i venstre og høyre stykke (svev.css), og hvor.
//
// x, y og b er venstrekanten, toppen og bredden i prosent av stykket. Høyden følger tegningens egne mål. Det venstre
// stykket er smalt og høyt (535 × 852), det høyre litt bredere (633 × 844), og de ytterste 13 prosentene av det høyre
// ligger utenfor vinduet. y kan gå ned til −9: så mye plass holder svev.css av over stykket i lave vinduer. x kan gå
// over 100 og under 0: tegningen står da inn mot midten, under teksten. vai er hvor mye tegningen vaier i grader:
// blomster rører seg, redskap nesten ikke. henger:
// tegningen vrir seg rundt toppen i stedet for bunnen. mobil: den ene tegningen i hvert stykke som står igjen på
// mobil, hel.
//
// HARMONI. Marte 2026-12-30 om de første rundene: «Mye er rotete satt sammen, du må se at det er harmoni i alt»,
// «Alle alternativene var så firkanta», «Forsiden er mer organisk der de passer sammen bedre». Reglene for m, n og o:
// - Som på forsiden: blomster vokser inn fra kantene og hjørnene og får kuttes av kanten. Tingene (bøtte, kurv,
//   hatt, saks) står hele mellom dem. Ingen står rett opp og ned i sin egen rute: alt er vridd litt (vri).
// - Tegningene griper inn i hverandre uten at strekene krysser. Plassene er prøvd ut med silhuettene på 1440 × 900.
// - Omtrent samme strek. Tegningene er tegnet med ulik strektykkelse (7 til 13 enheter i filen), så bredden er
//   regnet ut fra streken: 2,1 til 3,1 piksler på 1440, størst på det som bærer siden.
export type Tegning = {
  motiv: Motiv
  x: number
  y: number
  b: number
  // Hvor mye tegningen er vridd, i grader med klokka, rundt midten av underkanten (eller overkanten, med henger).
  vri?: number
  vai?: number
  henger?: boolean
  mobil?: boolean
}
export type Tegnesett = { navn: string; venstre: Tegning[]; hoyre: Tegning[] }

// Målene på hver tegning (viewBox i filen), så plassen er satt av før filen er lastet.
export const MAL = {
  "blomst-med-rot": [742, 1162],
  blomsterbotte: [1022, 1208],
  blomstersaks: [1116, 916],
  bukett: [1086, 1240],
  forkle: [1080, 1198],
  fropose: [896, 1154],
  hyssing: [986, 816],
  lovemunn: [756, 1248],
  papirbukett: [988, 1222],
  plantespade: [950, 1042],
  "saa-brett": [1084, 956],
  selebukse: [562, 1222],
  stovler: [868, 1072],
  trillebar: [1190, 966],
  valmue: [782, 1200],
  vannkanne: [1166, 1072],
  beskjaeringssaks: [994, 1090],
  blomsterbod: [2168, 2188],
  blomsterglass: [848, 1180],
  blomstersykkel: [1178, 1072],
  drivhus: [1070, 1066],
  erteblomst: [806, 1210],
  georgine: [982, 1222],
  hagehansker: [1068, 1150],
  hostekurv: [1284, 890],
  matrem: [1026, 1212],
  merkelapp: [862, 1172],
  plantegaffel: [1002, 1130],
  potter: [652, 1172],
  saafro: [1030, 1192],
  skabiosa: [838, 1240],
  solhatt: [1228, 970],
} as const
export type Motiv = keyof typeof MAL

// MIDLERTIDIG: forslagene Marte velger mellom (design/runde23/). m, n og o er tredje runde. p er Martes eget oppsett
// (design/runde23/martes-skisse.png, «Hva om du kan lage noe slikt?»): to hauger som stiger fra midten nederst og ut
// mot kantene, elleve tegninger, ingen vridd. Størrelsene og plassene er målt i skissen hennes og lagt inn i samme
// forhold, 0,75 av arket hennes på en 1440 bred skjerm. Når hun har valgt, står bare det ene igjen.
export const JORDET: Record<string, Tegnesett> = {
  p: {
    navn: "Martes oppsett",
    venstre: [
      { motiv: "solhatt", x: 11.8, y: -8, b: 54.3, vai: 0.4 },
      { motiv: "bukett", x: 9.5, y: 19.8, b: 53.9, vai: 0.8, mobil: true },
      { motiv: "vannkanne", x: 53.9, y: 44.7, b: 47.2, vai: 0.3 },
      { motiv: "drivhus", x: 9.5, y: 59.4, b: 58.6, vai: 0.15 },
      { motiv: "saa-brett", x: 73, y: 70.7, b: 48.9, vai: 0.2 },
      { motiv: "blomstersaks", x: 110.6, y: 65.5, b: 29.1, vai: 0 },
    ],
    hoyre: [
      { motiv: "papirbukett", x: 34.8, y: 14.5, b: 44.4, vai: 0.8 },
      { motiv: "hyssing", x: 38.9, y: 44.7, b: 27.8, vai: 0.2 },
      { motiv: "stovler", x: 0.9, y: 59.8, b: 31.3, vai: 0.2 },
      { motiv: "trillebar", x: 32.5, y: 65.7, b: 52.9, vai: 0.3, mobil: true },
      { motiv: "beskjaeringssaks", x: -18.9, y: 76.8, b: 23.9, vai: 0 },
    ],
  },
  m: {
    navn: "Fra jordet",
    venstre: [
      { motiv: "skabiosa", x: -12.7, y: -0.8, b: 77.2, vri: -9, vai: 1 },
      { motiv: "beskjaeringssaks", x: 55.3, y: 1.8, b: 39.9, vri: 24, vai: 0 },
      { motiv: "blomsterbotte", x: 25.1, y: 36.5, b: 82.4, vri: 3, vai: 0.6, mobil: true },
    ],
    hoyre: [
      { motiv: "solhatt", x: 5.8, y: 4, b: 58.9, vri: -10, vai: 0.4 },
      { motiv: "lovemunn", x: 43.3, y: 4, b: 50.2, vri: 9, vai: 1 },
      { motiv: "hostekurv", x: 1.5, y: 62.7, b: 68.3, vri: 3, vai: 0.3, mobil: true },
    ],
  },
  n: {
    navn: "Buketten",
    venstre: [
      { motiv: "bukett", x: 14.2, y: -1.1, b: 85.3, vri: 10, vai: 0.8, mobil: true },
      { motiv: "georgine", x: -30.7, y: 52.9, b: 82.9, vri: -6, vai: 0.8 },
      { motiv: "blomstersaks", x: 54.4, y: 70.1, b: 50.1, vri: -12, vai: 0 },
    ],
    hoyre: [
      { motiv: "solhatt", x: 7.4, y: 2.6, b: 62.1, vri: -8, vai: 0.4, mobil: true },
      { motiv: "matrem", x: 35.4, y: 40.5, b: 74.5, vri: 8, vai: 1 },
      { motiv: "hagehansker", x: 2.3, y: 60.9, b: 43.2, vri: -10, vai: 0.3 },
    ],
  },
  o: {
    navn: "Mest blomster",
    venstre: [
      { motiv: "skabiosa", x: -12.7, y: -0.8, b: 77.2, vri: -9, vai: 1 },
      { motiv: "valmue", x: 48.9, y: -0.8, b: 50.3, vri: 12, vai: 1.2 },
      { motiv: "georgine", x: 18.5, y: 43.4, b: 86.7, vri: 5, vai: 0.7, mobil: true },
    ],
    hoyre: [
      { motiv: "erteblomst", x: 6.2, y: 2, b: 51, vri: -6, vai: 1 },
      { motiv: "lovemunn", x: 52.5, y: 0.8, b: 47.9, vri: 6, vai: 1 },
      { motiv: "matrem", x: 30.7, y: 54.5, b: 71.4, vri: 3, vai: 0.8, mobil: true },
      { motiv: "blomstersaks", x: 0, y: 75.8, b: 34.8, vri: 6, vai: 0 },
    ],
  },
}

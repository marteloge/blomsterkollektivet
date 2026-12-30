// PÅ BLOMSTERJORDET: tegningene i toppen på siden for bønder (Marte 2026-12-30: «andre illustrasjoner på "for bønder"
// siden»). Strektegningene ligger i public/blaatrykk/jordet/, to sett på seksten. Hvert sett under er ett forslag til
// toppen: hvilke tegninger som står i venstre og høyre stykke (svev.css), og hvor.
//
// x, y og b er venstrekanten, toppen og bredden i prosent av stykket. Høyden følger tegningens egne mål. Det venstre
// stykket er smalt og høyt (535 × 852), det høyre litt bredere (633 × 844), og de ytterste 13 prosentene av det høyre
// ligger utenfor vinduet. vai er hvor mye tegningen vaier i grader: blomster og det som henger, rører seg, redskap
// nesten ikke. henger: tegningen vrir seg rundt toppen i stedet for bunnen. mobil: den ene tegningen i hvert stykke som
// står igjen på mobil, hel.
export type Tegning = { motiv: Motiv; x: number; y: number; b: number; vai?: number; henger?: boolean; mobil?: boolean }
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

// MIDLERTIDIG: seks forslag Marte velger mellom (design/runde23/). Når hun har valgt, står bare det ene igjen.
export const JORDET: Record<string, Tegnesett> = {
  a: {
    navn: "Redskapene",
    venstre: [
      { motiv: "bukett", x: 5, y: 0, b: 80, vai: 1, mobil: true },
      { motiv: "trillebar", x: 6, y: 57, b: 84, vai: 0.3 },
      { motiv: "plantespade", x: 62, y: 40, b: 38, vai: 1.4, henger: true },
    ],
    hoyre: [
      { motiv: "vannkanne", x: 14, y: 0, b: 70, vai: 0.6, mobil: true },
      { motiv: "stovler", x: 42, y: 51, b: 44, vai: 0.3 },
      { motiv: "blomstersaks", x: -4, y: 70, b: 42, vai: 0 },
    ],
  },
  b: {
    navn: "Boden og sykkelen",
    venstre: [
      { motiv: "merkelapp", x: 6, y: 2, b: 36, vai: 1.6, henger: true },
      { motiv: "papirbukett", x: 46, y: 3, b: 46, vai: 1 },
      { motiv: "blomsterbod", x: 5, y: 41, b: 90, vai: 0.2, mobil: true },
    ],
    hoyre: [
      { motiv: "blomsterglass", x: 56, y: 0, b: 28, vai: 0.8 },
      { motiv: "hostekurv", x: 4, y: 14, b: 50, vai: 0.4 },
      { motiv: "blomstersykkel", x: 8, y: 47, b: 76, vai: 0.3, mobil: true },
    ],
  },
  c: {
    navn: "Drivhuset",
    venstre: [
      { motiv: "saafro", x: 0, y: 1, b: 54, vai: 0.8, henger: true },
      { motiv: "fropose", x: 58, y: 12, b: 32, vai: 1 },
      { motiv: "drivhus", x: 5, y: 43, b: 88, vai: 0.2, mobil: true },
    ],
    hoyre: [
      { motiv: "blomst-med-rot", x: 40, y: 0, b: 36, vai: 1.2 },
      { motiv: "plantegaffel", x: 4, y: 20, b: 30, vai: 1.4, henger: true },
      { motiv: "saa-brett", x: 4, y: 58, b: 60, vai: 0.3, mobil: true },
      { motiv: "potter", x: 64, y: 54, b: 23, vai: 0.3 },
    ],
  },
  d: {
    navn: "Høsten",
    venstre: [
      { motiv: "beskjaeringssaks", x: 10, y: 2, b: 46, vai: 0 },
      { motiv: "blomsterbotte", x: 5, y: 38, b: 76, vai: 0.8, mobil: true },
      { motiv: "hyssing", x: 58, y: 76, b: 40, vai: 0.2 },
    ],
    hoyre: [
      { motiv: "solhatt", x: 12, y: 2, b: 64, vai: 0.5 },
      { motiv: "hagehansker", x: 52, y: 37, b: 32, vai: 0.4 },
      { motiv: "hostekurv", x: 0, y: 63, b: 68, vai: 0.3, mobil: true },
    ],
  },
  e: {
    navn: "Bonden",
    venstre: [
      { motiv: "selebukse", x: 8, y: 0, b: 40, vai: 1.2, henger: true },
      { motiv: "forkle", x: 44, y: 20, b: 52, vai: 1, henger: true },
      { motiv: "stovler", x: 6, y: 60, b: 50, vai: 0.3, mobil: true },
    ],
    hoyre: [
      { motiv: "solhatt", x: 14, y: 2, b: 60, vai: 0.5, mobil: true },
      { motiv: "hagehansker", x: 50, y: 38, b: 34, vai: 0.4 },
      { motiv: "bukett", x: -2, y: 50, b: 50, vai: 1 },
    ],
  },
  f: {
    navn: "To store",
    venstre: [{ motiv: "bukett", x: 6, y: 14, b: 96, vai: 1, mobil: true }],
    hoyre: [{ motiv: "blomstersaks", x: 2, y: 34, b: 80, vai: 0, mobil: true }],
  },
}

// PÅ BLOMSTERJORDET: tegningene i toppen på siden for bønder (Marte 2026-12-30: «andre illustrasjoner på "for bønder"
// siden»). Strektegningene ligger i public/blaatrykk/jordet/, to sett på seksten. Hvert sett under er ett forslag til
// toppen: hvilke tegninger som står i venstre og høyre stykke (svev.css), og hvor.
//
// x, y og b er venstrekanten, toppen og bredden i prosent av stykket. Høyden følger tegningens egne mål. Det venstre
// stykket er smalt og høyt (535 × 852), det høyre litt bredere (633 × 844), og de ytterste 13 prosentene av det høyre
// ligger utenfor vinduet. y holdes fra 0 og opp: i lave vinduer når stykket helt opp til menyen, og det som stikker
// over, kuttes. vai er hvor mye tegningen vaier i grader: blomster og det som henger, rører seg, redskap nesten
// ikke. henger: tegningen vrir seg rundt toppen i stedet for bunnen. mobil: den ene tegningen i hvert stykke som
// står igjen på mobil, hel.
//
// HARMONI (Marte 2026-12-30: «Mye er rotete satt sammen, du må se at det er harmoni i alt»). Tre regler for g, h og i:
// - Samme strek. Tegningene er tegnet med ulik strektykkelse (7 til 13 enheter i filen), så bredden er regnet ut
//   slik at streken blir like tykk på skjermen i alle, omtrent 2,6 til 3 piksler på 1440. Før var saksen dobbelt så
//   kraftig som buketten, og hanskene halvparten.
// - To i hvert stykke, én over og én under, med luft mellom, og omtrent like mye til venstre som til høyre.
// - Tegninger som hører sammen: saks og bøtte, hatt og kurv.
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

// MIDLERTIDIG: forslagene Marte velger mellom (design/runde23/). g, h og i er andre runde, bygget på d og f, som hun
// likte best i første. Når hun har valgt, står bare det ene igjen.
export const JORDET: Record<string, Tegnesett> = {
  g: {
    navn: "Høsten, ryddet",
    venstre: [
      { motiv: "beskjaeringssaks", x: 21.3, y: 0, b: 47, vai: 0 },
      { motiv: "blomsterbotte", x: 14.2, y: 40.5, b: 78.5, vai: 0.8, mobil: true },
    ],
    hoyre: [
      { motiv: "solhatt", x: 11.3, y: 0, b: 66.9, vai: 0.5 },
      { motiv: "hostekurv", x: 8.4, y: 61, b: 72.4, vai: 0.4, mobil: true },
    ],
  },
  h: {
    navn: "Buketten og saksen, fylt ut",
    venstre: [
      { motiv: "bukett", x: 15.4, y: 0, b: 77.1, vai: 0.8, mobil: true },
      { motiv: "blomstersaks", x: 30.7, y: 66.2, b: 61, vai: 0 },
    ],
    hoyre: [
      { motiv: "solhatt", x: 11.3, y: 0, b: 66.9, vai: 0.5, mobil: true },
      { motiv: "hagehansker", x: 19.1, y: 55.2, b: 54.1, vai: 0.4 },
    ],
  },
  i: {
    navn: "Blomster i alt",
    venstre: [
      { motiv: "hyssing", x: 21.3, y: 0, b: 66.9, vai: 0.2 },
      { motiv: "blomsterbotte", x: 14.2, y: 40.5, b: 78.5, vai: 0.8, mobil: true },
    ],
    hoyre: [
      { motiv: "blomsterglass", x: 22, y: 0, b: 50, vai: 0.8 },
      { motiv: "hostekurv", x: 8.4, y: 61, b: 72.4, vai: 0.4, mobil: true },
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
  f: {
    navn: "To store",
    venstre: [{ motiv: "bukett", x: 6, y: 14, b: 96, vai: 1, mobil: true }],
    hoyre: [{ motiv: "blomstersaks", x: 2, y: 34, b: 80, vai: 0, mobil: true }],
  },
}

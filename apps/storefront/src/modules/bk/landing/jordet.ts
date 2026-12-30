// PÅ BLOMSTERJORDET: tegningene i toppen på siden for bønder (Marte 2026-12-30: «andre illustrasjoner på "for bønder"
// siden»). Strektegningene ligger i public/blaatrykk/jordet/. Oppsettet er Martes eget
// (design/runde23/martes-skisse.png, «Hva om du kan lage noe slikt?»): to hauger som stiger fra midten nederst og ut
// mot kantene. Størrelsene og plassene er målt i skissen hennes og lagt inn i samme forhold, 0,86 av arket hennes på en
// 1440 bred skjerm, og skjøvet rundt 40 piksler ut over hver side og under bunnen («noe større og at de kommer litt
// mer ut av kanten»). Høstekurven øverst til høyre og merkelappen i menyen (svev.css) kom til etterpå («noen bilder
// oppe også»).
//
// x, y og b er venstrekanten, toppen og bredden i prosent av stykket (svev.css). Høyden følger tegningens egne mål.
// Det venstre stykket er smalt og høyt (535 × 852), det høyre litt bredere (633 × 844), og de ytterste 13 prosentene
// av det høyre ligger utenfor vinduet. y kan gå ned til −16: så mye plass holder svev.css av over stykket i lave
// vinduer. x kan gå over 100 og under 0: tegningen står da inn mot midten, under teksten. vai er hvor mye tegningen
// vaier i grader: buketter rører seg, redskap nesten ikke. liten: tegningene som står igjen under 1120 piksler bredde,
// der det ikke er plass til alle (Marte 2026-12-30: «en redusert versjon på disse mindre skjermene»). Det er de som
// står ytterst i hvert stykke, så de kan være større uten å nå teksten. mobil: den ene i hvert stykke som står igjen
// på mobil.
//
// Flyttes en tegning, må den prøves mot teksten på flere bredder: såbrettet, saksene og støvlene står tett på
// ingressen og knappen.
export type Tegning = { motiv: Motiv; x: number; y: number; b: number; vai: number; liten?: boolean; mobil?: boolean }
export type Tegnesett = { venstre: Tegning[]; hoyre: Tegning[] }

// Målene på hver tegning (viewBox i filen), så plassen er satt av før filen er lastet.
export const MAL = {
  beskjaeringssaks: [994, 1090],
  blomstersaks: [1116, 916],
  bukett: [1086, 1240],
  drivhus: [1070, 1066],
  hostekurv: [1284, 890],
  hyssing: [986, 816],
  papirbukett: [988, 1222],
  "saa-brett": [1084, 956],
  solhatt: [1228, 970],
  stovler: [868, 1072],
  trillebar: [1190, 966],
  vannkanne: [1166, 1072],
} as const
export type Motiv = keyof typeof MAL

export const JORDET: Tegnesett = {
  venstre: [
    { motiv: "solhatt", x: -2.1, y: -15.8, b: 62.6, vai: 0.4 },
    { motiv: "bukett", x: -4.7, y: 16.2, b: 61.8, vai: 0.8, liten: true, mobil: true },
    { motiv: "vannkanne", x: 46.5, y: 45, b: 54.3, vai: 0.3 },
    { motiv: "drivhus", x: -4.7, y: 61.6, b: 67.5, vai: 0.15, liten: true },
    { motiv: "saa-brett", x: 68.3, y: 74.7, b: 56.2, vai: 0.2 },
    { motiv: "blomstersaks", x: 111.4, y: 70.6, b: 33.4, vai: 0 },
  ],
  hoyre: [
    { motiv: "hostekurv", x: 8.7, y: -14.9, b: 44.8, vai: 0.3 },
    { motiv: "papirbukett", x: 37.1, y: 8.5, b: 51.8, vai: 0.8, liten: true },
    { motiv: "hyssing", x: 42.1, y: 43.8, b: 32.3, vai: 0.2, liten: true },
    { motiv: "stovler", x: -2.4, y: 61.5, b: 36.5, vai: 0.2 },
    { motiv: "trillebar", x: 34.5, y: 68.5, b: 61.7, vai: 0.3, liten: true, mobil: true },
    { motiv: "beskjaeringssaks", x: -25.6, y: 81.4, b: 28, vai: 0 },
  ],
}

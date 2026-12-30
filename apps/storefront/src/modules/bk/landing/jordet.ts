// PÅ BLOMSTERJORDET: tegningene i toppen på siden for bønder (Marte 2026-12-30: «andre illustrasjoner på "for bønder"
// siden»). Strektegningene ligger i public/blaatrykk/jordet/.
//
// Fem tegninger, store som blomstene på forsiden: buketten over drivhuset til venstre, papirbuketten over hyssingen
// og trillebåra til høyre. De går ut over sidekantene, og drivhuset og trillebåra går ned under bunnen. Det begynte
// med Martes eget oppsett med elleve tegninger (design/runde23/martes-skisse.png), som ble lagt ut. Da hun så det på
// domenet: «for bønder har fortsatt litt små ikoner. Liker bedre sånn som landingssiden er med større
// illustrasjonener», «du kan kutte noen ting om det blir for mange». De fem er de som sto ytterst i oppsettet hennes,
// på samme plasser i forhold til hverandre, omtrent halvannen gang så store. Merkelappen i menyen står i svev.css.
//
// x, y og b er venstrekanten, toppen og bredden i prosent av stykket (svev.css). Høyden følger tegningens egne mål.
// Det venstre stykket er smalt og høyt (535 × 852), det høyre litt bredere (633 × 844), og de ytterste 13 prosentene
// av det høyre ligger utenfor vinduet. y er aldri under 0: stykket er aldri høyere enn toppen, så ingenting kuttes
// under menyen. vai er hvor mye tegningen vaier i grader: buketter rører seg, ting nesten ikke. mobil: den ene
// tegningen i hvert stykke som står igjen på mobil.
//
// Ingen av dem når inn til teksten på noen bredde: de slutter 26 prosent inn fra venstre og begynner 72 prosent inn
// fra høyre, og ingressen står mellom 30 og 70. Flyttes en tegning innover, må den prøves mot teksten på flere bredder
// og språk.
export type Tegning = { motiv: Motiv; x: number; y: number; b: number; vai: number; mobil?: boolean }
export type Tegnesett = { venstre: Tegning[]; hoyre: Tegning[] }

// Målene på hver tegning (viewBox i filen), så plassen er satt av før filen er lastet.
export const MAL = {
  bukett: [1086, 1240],
  drivhus: [1070, 1066],
  hyssing: [986, 816],
  papirbukett: [988, 1222],
  trillebar: [1190, 966],
} as const
export type Motiv = keyof typeof MAL

export const JORDET: Tegnesett = {
  venstre: [
    { motiv: "bukett", x: -8.2, y: 0.9, b: 94.5, vai: 0.8, mobil: true },
    { motiv: "drivhus", x: 8.1, y: 57.3, b: 87.4, vai: 0.15 },
  ],
  hoyre: [
    { motiv: "papirbukett", x: 21.9, y: 2, b: 73.9, vai: 0.8 },
    { motiv: "hyssing", x: 7.3, y: 40.2, b: 35, vai: 0.2 },
    { motiv: "trillebar", x: 11.6, y: 60.3, b: 81.7, vai: 0.3, mobil: true },
  ],
}

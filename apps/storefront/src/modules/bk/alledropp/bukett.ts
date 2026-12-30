// BUKETTEN i droppanelet (dropppanel.tsx): hvor blomsterhodene står. Fra design/runde20/index.html, forslag E
// (Marte 2026-12-30: «Kan en ha blomsterhodene like store, men satt sammen organisk?»).
//
// Hodene står på et sekskantet gitter, som i en bukett. De n plassene nærmest midten brukes, så sju hoder blir ett i
// midten med seks rundt, og færre hoder er et utsnitt av det samme mønsteret. Alle er like store, ligger litt over
// hverandre, og hvert hode er skjøvet og vridd litt. Ingenting er tilfeldig: samme antall gir samme bukett.

// Hoder per side. Har droppet flere sorter, blar man til de neste (hodesider.tsx).
export const HODER_PER_SIDE = 7

// Avstanden mellom to hoder i hodebredder: de ligger 12 % over hverandre.
const TETT = 0.88
// Vrien på hodene, i grader, etter tur.
const VRI = [-6, 4, -3, 5, -5, 7]

// Plassene på gitteret rundt midten, nok til en hel side og vel så det.
const PLASSER: [number, number][] = []
for (let rad = -3; rad <= 3; rad++) {
  for (let kol = -4; kol <= 4; kol++) {
    PLASSER.push([(kol + (rad & 1 ? 0.5 : 0)) * TETT, rad * 0.866 * TETT])
  }
}
// Midten ligger litt ved siden av en plass, så rekkefølgen utover er entydig og formen blir litt skjev.
const fraMidten = ([x, y]: [number, number]) => Math.hypot(x - 0.25 * TETT, y - 0.15 * TETT)
// Kopi og sort, ikke toSorted: filen kjører i nettleseren, og Safari før 16 og Firefox før 115 har ikke toSorted.
const INNENFRA = [...PLASSER].sort((a, b) => fraMidten(a) - fraMidten(b))

const to = (tall: number) => Math.round(tall * 100) / 100

export type Bukett = {
  // Bredden på buketten i prosent av flaten den står på.
  bredde: number
  // Bredden delt på høyden.
  form: number
  // Plassen til hvert hode i prosent av buketten (x og bredde av bredden, y av høyden), og vrien i grader.
  hoder: { x: number; y: number; w: number; r: number }[]
}

const laget = new Map<number, Bukett>()

export function bukett(n: number): Bukett {
  const ferdig = laget.get(n)
  if (ferdig) {
    return ferdig
  }
  const valgt = INNENFRA.slice(0, n)
    // Ovenfra og ned, så hodene i raden under ligger over raden over.
    .sort((a, b) => a[1] - b[1] || a[0] - b[0])
    .map(([x, y], i) => [x + (((i * 7) % 5) - 2) * 0.02, y + (((i * 3) % 5) - 2) * 0.02, VRI[i % VRI.length]])
  const x0 = Math.min(...valgt.map((hode) => hode[0]))
  const y0 = Math.min(...valgt.map((hode) => hode[1]))
  const bred = Math.max(...valgt.map((hode) => hode[0])) - x0 + 1
  const hoy = Math.max(...valgt.map((hode) => hode[1])) - y0 + 1
  // Ett hode er 34 % av flatens bredde, og større når det bare er ett eller to. Buketten fyller høyst 96 %.
  const hodebredde = n === 1 ? 50 : n === 2 ? 42 : 34
  const ny = {
    bredde: to(Math.min(96, bred * hodebredde)),
    form: to(bred / hoy),
    hoder: valgt.map(([x, y, r]) => ({ x: to(((x - x0) / bred) * 100), y: to(((y - y0) / hoy) * 100), w: to(100 / bred), r })),
  }
  laget.set(n, ny)
  return ny
}

// Sidene med hoder: fulle sider, og resten på den siste (45 sorter gir seks sider med sju og én med tre).
export const hodesider = <T>(hoder: T[]): T[][] =>
  Array.from({ length: Math.ceil(hoder.length / HODER_PER_SIDE) }, (_, i) =>
    hoder.slice(i * HODER_PER_SIDE, (i + 1) * HODER_PER_SIDE)
  )

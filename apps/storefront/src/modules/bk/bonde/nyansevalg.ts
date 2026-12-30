import type { Fargegruppe, Nyanse } from "@lib/bk/typer"

// Nyansene bonden har valgt for en sort, i den rekkefølgen hun valgte dem. Den første er hovedfargen.
// Rene funksjoner, så de kan prøves uten skjemaet rundt.

// Et trykk på en nyanse i paletten: den legges sist om den ikke er valgt, ellers tas den bort.
export const veksleNyanse = (valgte: Nyanse[], nyanse: Nyanse): Nyanse[] =>
  valgte.includes(nyanse) ? taBortNyanse(valgte, nyanse) : [...valgte, nyanse]

export const taBortNyanse = (valgte: Nyanse[], nyanse: Nyanse): Nyanse[] => valgte.filter((n) => n !== nyanse)

// Flytter nyansen først. De andre beholder rekkefølgen sin.
export const somHovedfarge = (valgte: Nyanse[], nyanse: Nyanse): Nyanse[] => [
  nyanse,
  ...valgte.filter((n) => n !== nyanse),
]

// Fargegruppene nyansene hører til, hver én gang, i nyansenes rekkefølge. Samme regel som fargegrupperAv i Medusa.
// Gruppen slås opp med «gruppe» (NYANSER[nyanse].gruppe), så filen ikke trenger paletten selv.
export const fargegrupperAv = (nyanser: Nyanse[], gruppe: (nyanse: Nyanse) => Fargegruppe): Fargegruppe[] => [
  ...new Set(nyanser.map(gruppe)),
]

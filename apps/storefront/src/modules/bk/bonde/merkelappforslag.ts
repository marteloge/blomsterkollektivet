// FORSLAG TIL MERKELAPPER ut fra sortene i droppet. Bonden trykker på et forslag for å legge det til. Ingenting fylles
// inn av seg selv. Levetiden og bruken står på arten i plantebiblioteket.

// Nøklene i den rekkefølgen forslagene vises. Ordene står i admin.json under oppsett.merkelappord.
export const MERKELAPPER = [
  "ettarig", "toarig", "flerarig", "snittblomst", "torkeblomst", "bed", "krukke", "pollinator", "spiselig",
] as const

export type Merkelapp = (typeof MERKELAPPER)[number]

// levetid er null når arten ikke er kjent. Sorten teller likevel med i droppet.
export type Merkelappsort = { levetid: string | null; bruk: readonly string[] }

// En merkelapp foreslås når minst halvparten av sortene har den. Verdier som ikke er nøkler, overses.
export function merkelappforslag(sorter: readonly Merkelappsort[]): Merkelapp[] {
  const antall = new Map<string, number>()
  for (const sort of sorter) {
    // Et Set, så samme verdi to ganger på én sort bare teller én gang.
    for (const verdi of new Set([sort.levetid, ...sort.bruk])) {
      if (verdi) antall.set(verdi, (antall.get(verdi) ?? 0) + 1)
    }
  }
  return MERKELAPPER.filter((nokkel) => {
    const har = antall.get(nokkel) ?? 0
    return har > 0 && har * 2 >= sorter.length
  })
}

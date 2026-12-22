import { Hendelse } from "@lib/bk/bondeside-typer"
import { leggTilDager, leggTilManeder, minutter, Na } from "@modules/bk/bondeside/tid"

// GANGENE det går an å melde seg på: fra i dag, høyst et år frem, og ikke en gang som har begynt. Reglene for
// gjentakelsen er de samme som i agenda.ts og i apps/backend/src/lib/pamelding.ts (ganger, erApen).

export type Pameldingsgang = { dato: string; ledige: number | null }

// Høyst så mange ganger å velge mellom. En ukentlig hendelse har ellers over femti.
const MAKS = 12

export function kommendeGanger(h: Hendelse, na: Na): Pameldingsgang[] {
  const omEttAar = leggTilDager(na.dato, 366)
  const slutt = h.gjentas !== "nei" && h.gjentas_til && h.gjentas_til < omEttAar ? h.gjentas_til : omEttAar
  const ut: Pameldingsgang[] = []
  for (let n = 0; n < (h.gjentas === "nei" ? 1 : 400) && ut.length < MAKS; n++) {
    const dato = h.gjentas === "uke" ? leggTilDager(h.dato, 7 * n) : leggTilManeder(h.dato, n)
    if (dato > slutt) {
      break
    }
    const begynt = dato < na.dato || (dato === na.dato && !!h.fra && na.minutter >= minutter(h.fra))
    if (!begynt) {
      ut.push({ dato, ledige: h.plasser === null ? null : Math.max(0, h.plasser - (h.pameldte?.[dato] ?? 0)) })
    }
  }
  return ut
}

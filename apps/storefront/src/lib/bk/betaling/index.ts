import "server-only"
import { kort } from "./kort"
import { manuell } from "./manuell"
import type { Betalingsmate, ValgtBetaling } from "./typer"

export type { Betalingsmate, ValgtBetaling }

// Betalingsmåtene kassen kan bruke, i den rekkefølgen de foretrekkes: kort med Stripe når backend har det på, ellers
// Medusas testbetaling for lokal prøving.
const BETALINGSMATER: Betalingsmate[] = [kort, manuell]

export const KORT = kort.id

// Den første betalingsmåten som regionen har og som kan brukes her. Null når ingen kan: da er betalingsknappen
// sperret med en forklaring, og ingenting sendes til Medusa.
export const velgBetalingsmate = (leverandorer: string[]) =>
  BETALINGSMATER.find((mate) => leverandorer.includes(mate.id) && mate.tilgjengelig()) ?? null

export const tilValgt = ({ id, tekst, test }: Betalingsmate): ValgtBetaling => ({ id, tekst, test })

import { MedusaError } from "@medusajs/framework/utils"
import { da } from "./da"
import { en } from "./en"
import { nb, type Nokkel, type Tekster } from "./nb"
import { sv } from "./sv"

// TEKSTER PÅ FLERE SPRÅK: e-post til kunder og bønder, og feilmeldinger de ser. Norsk er grunnspråket og fasit.
// Kunden og bonden får språket butikken viser (x-medusa-locale, req.locale). E-post går på språket som er lagret:
// bonde.sprak for bønder, metadata.sprak for kunder. Varsler til administrator er alltid på norsk.

export type { Nokkel }
export type Verdier = Record<string, string | number>

// Som SPRAK i apps/storefront/src/i18n/sprak.ts.
const SPRAK = ["nb", "sv", "da", "en"] as const
export type Sprak = (typeof SPRAK)[number]
const TEKSTER: Record<Sprak, Tekster> = { nb, sv, da, en }

// Språket i en kode som «sv-SE» (x-medusa-locale) eller «sv» (lagret på bonden og kunden).
// Alt annet, også ingenting, er norsk.
export function sprakFra(kode: unknown): Sprak {
  const sprak = typeof kode === "string" ? kode.split("-")[0].toLowerCase() : ""
  return SPRAK.find((s) => s === sprak) ?? "nb"
}

// Den delen av ICU-formatet butikken bruker (next-intl) som tekstene her trenger: {navn} og
// {antall, plural, one {# plugg} other {# plugger}}. Trengs mer (select, nøstede former), bør intl-messageformat inn.
const FLERTALL = /\{(\w+), plural, one \{([^{}]*)\} other \{([^{}]*)\}\}/g

export function tekst(sprak: unknown, nokkel: Nokkel, verdier: Verdier = {}) {
  const valgt = sprakFra(sprak)
  return TEKSTER[valgt][nokkel]
    .replace(FLERTALL, (_, navn: string, en: string, flere: string) => {
      const antall = Number(verdier[navn])
      return (new Intl.PluralRules(valgt).select(antall) === "one" ? en : flere).replace(/#/g, String(antall))
    })
    .replace(/\{(\w+)\}/g, (hele, navn: string) => (navn in verdier ? String(verdier[navn]) : hele))
}

// FEILMELDINGER. En feil som kunden eller bonden kan se, lages med feil() eller feilAv(). Meldingen er norsk, og
// delene den er laget av, ligger på feilen. Når feilen sendes, skrives meldingen om på språket forespørselen ba om
// (oversettFeil, brukt i src/api/middlewares.ts). Delene følger med når en arbeidsflyt kaster feilen videre, for
// Medusa kopierer feltene på feilen.

// En del er en tekst herfra med verdiene sine, eller ferdig tekst som vises som den er (zods egne meldinger).
export type Del = { nokkel: Nokkel; verdier?: Verdier } | { tekst: string }

const skriv = (sprak: Sprak, deler: Del[]) =>
  deler.map((del) => ("nokkel" in del ? tekst(sprak, del.nokkel, del.verdier) : del.tekst)).join(" ")

export const feil = (type: string, nokkel: Nokkel, verdier?: Verdier) => feilAv(type, [{ nokkel, verdier }])

// Flere setninger etter hverandre, som alt som mangler i et utkast.
export const feilAv = (type: string, deler: Del[]) =>
  Object.assign(new MedusaError(type, skriv("nb", deler)), { tekster: deler })

// Meldingene i skjemaene (zod) er norsk tekst herfra, hentet med norsk(). zod og Medusa setter dem sammen til
// «sti: melding; sti: melding», noen ganger med «Invalid request: » foran (src/lib/valider.ts og Medusas
// validateAndTransformBody). Ved oversetting slås hver melding opp igjen. Det som ikke står her, blir stående.
export const norsk = (nokkel: Nokkel) => nb[nokkel]

const NORSK = new Map(Object.entries(nb).map(([nokkel, tekst]) => [tekst, nokkel as Nokkel]))

export const delFra = (melding: string): Del => {
  const nokkel = NORSK.get(melding)
  return nokkel ? { nokkel } : { tekst: melding }
}

const STYKKE = /^((?:Invalid request: )?(?:[\w.]+: )?)(.*)$/s

const oversettSkjemamelding = (sprak: Sprak, melding: string) =>
  melding
    .split("; ")
    .map((stykke) => {
      const [, foran = "", resten = stykke] = stykke.match(STYKKE) ?? []
      const nokkel = NORSK.get(resten)
      return nokkel ? foran + tekst(sprak, nokkel) : stykke
    })
    .join("; ")

// Feilen kan være en MedusaError, eller en kopi av den når den kommer fra en arbeidsflyt.
export function oversettFeil<T>(feil: T, locale: unknown): T {
  const sprak = sprakFra(locale)
  if (sprak === "nb" || !feil || typeof feil !== "object") {
    return feil
  }
  const f = feil as { tekster?: Del[]; message?: unknown }
  if (Array.isArray(f.tekster)) {
    f.message = skriv(sprak, f.tekster)
  } else if (typeof f.message === "string") {
    f.message = oversettSkjemamelding(sprak, f.message)
  }
  return feil
}

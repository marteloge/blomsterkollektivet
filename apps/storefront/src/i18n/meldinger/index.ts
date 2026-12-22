import { Sprak, STANDARDSPRAK } from "../sprak"

// Tekstene ligger i én fil per språk og navnerom: meldinger/<sprak>/<navnerom>.json. Norsk er fasit. En tekst som
// mangler på et annet språk, vises på norsk til den er oversatt. Svensk, dansk og engelsk er oversatt av KI og skal
// leses av noen med språket som morsmål før lansering (docs/norden.md).
//
// Nytt navnerom: legg det til i NAVNEROM og lag filen for alle fire språk.
export const NAVNEROM = [
  "felles",
  "forside",
  "bibliotek",
  "dropp",
  "bonde",
  "admin",
  "konto",
  "om",
  "innebygd",
  "pamelding",
  "foresporsel",
  "folg",
  // Kassen og kvitteringen (docs/kasse.md)
  "kasse",
  // Vurderingene: skjemaet fra e-posten (bolk 5, docs/vurderinger.md)
  "vurdering",
  // Bestillingene hos bonden og på Min side
  "ordre",
  // Siden som selger Blomsterkollektivet til bøndene (/for-bonder)
  "forbonder",
  // Samtalene mellom bonden og kunden: innboksen, /samtale/<nokkel> og Meldinger på Min side
  "samtale",
] as const
export type Navnerom = (typeof NAVNEROM)[number]

type Tekster = { [nokkel: string]: string | Tekster }

// Filen velges av språket ved kjøring, derfor dynamisk import: bare språket som trengs, lastes.
const last = async (sprak: Sprak, navnerom: Navnerom): Promise<Tekster> =>
  (await import(`./${sprak}/${navnerom}.json`)).default as Tekster

// Legger tekstene for språket oppå de norske, nøkkel for nøkkel.
const flett = (norsk: Tekster, annet: Tekster): Tekster => {
  const ut: Tekster = { ...norsk }
  for (const [nokkel, verdi] of Object.entries(annet)) {
    const grunn = ut[nokkel]
    ut[nokkel] =
      typeof verdi === "object" && typeof grunn === "object" ? flett(grunn, verdi) : verdi
  }
  return ut
}

export const meldinger = async (sprak: Sprak) => {
  const alle = await Promise.all(
    NAVNEROM.map(async (navnerom) => {
      const norsk = await last(STANDARDSPRAK, navnerom)
      const tekster = sprak === STANDARDSPRAK ? norsk : flett(norsk, await last(sprak, navnerom))
      return [navnerom, tekster] as const
    })
  )
  return Object.fromEntries(alle)
}

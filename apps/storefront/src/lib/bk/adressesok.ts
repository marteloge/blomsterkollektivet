// ADRESSESØK I KASSEN: det rene i oppslaget hos Kartverket (ws.geonorge.no/adresser/v1/sok), skilt fra ruten
// (app/adressesok/route.ts) så det kan prøves uten nett. Nettleseren spør vår egen rute, aldri Kartverket, så
// Kartverket ser tjeneren vår og teksten, ikke kunden.

export type Adresseforslag = { adresse: string; postnummer: string; poststed: string }

export const KARTVERKET_ADRESSESOK = "https://ws.geonorge.no/adresser/v1/sok"
export const MAKS_FORSLAG = 6
export const MIN_TEGN = 3
export const MAKS_TEGN = 80

// Søketeksten til Kartverket, eller null når teksten ikke skal slås opp. Kartverket krever at alle ordene finnes i
// treffet, og en stjerne på det siste ordet gjør det til et prefiks, så «Løkkeveien 10 stav» finner Stavanger før
// kunden har skrevet ferdig. Stjerne og andre tegn søket tolker selv, tas bort, så kunden ikke kan lage et annet søk
// enn det hun skrev. Komma skiller ord som mellomrom.
export function lagAdressesok(q: string | null | undefined): string | null {
  const tekst = (q ?? "").trim()
  if (tekst.length < MIN_TEGN || tekst.length > MAKS_TEGN) {
    return null
  }
  const ord = tekst
    .replace(/[^\p{L}\p{N}\s.'/-]/gu, " ")
    .split(/\s+/)
    .filter((o) => /[\p{L}\p{N}]/u.test(o))
  if (ord.length === 0) {
    return null
  }
  return `${ord.join(" ")}*`
}

// Adressen til Kartverket med søket og bare feltene vi bruker.
export function lagAdresseUrl(base: string, sok: string): string {
  const url = new URL(base)
  url.searchParams.set("sok", sok)
  url.searchParams.set("treffPerSide", String(MAKS_FORSLAG))
  url.searchParams.set("filtrer", "adresser.adressetekst,adresser.postnummer,adresser.poststed")
  return url.toString()
}

// Småordene i et poststed står med liten bokstav, som i «Mo i Rana» og «Bø i Telemark».
const SMAORD: Record<string, true> = { i: true, på: true, og: true, ved: true }

// Kartverket gir poststedet med store bokstaver, slik Posten fører det. Kunden skal se det slik hun skriver det selv:
// «STAVANGER» blir «Stavanger», «MO I RANA» blir «Mo i Rana» og «SØR-ODAL» blir «Sør-Odal». En bokstav alene som
// ikke er et småord, er en del av navnet og står stor, som i «Kristiansund N».
export function vanligPoststed(poststed: string): string {
  return poststed
    .trim()
    .split(/\s+/)
    .map((ord, i) => {
      const lite = ord.toLocaleLowerCase("nb")
      if (i > 0 && SMAORD[lite] === true) {
        return lite
      }
      if (ord.length === 1) {
        return ord.toLocaleUpperCase("nb")
      }
      return lite.replace(/(^|-)(\p{L})/gu, (_, skille: string, b: string) => skille + b.toLocaleUpperCase("nb"))
    })
    .join(" ")
}

// Svaret fra Kartverket som forslag. Svaret kommer utenfra, så hvert treff kontrolleres: uten tekst, uten et
// postnummer på fire sifre eller uten poststed tas det ikke med. Samme adresse to ganger vises én gang.
export function lesAdressesvar(svar: unknown): Adresseforslag[] {
  const adresser = (svar as { adresser?: unknown } | null)?.adresser
  if (!Array.isArray(adresser)) {
    return []
  }
  const forslag: Adresseforslag[] = []
  const sett = new Set<string>()
  for (const a of adresser) {
    const { adressetekst, postnummer, poststed } = (a ?? {}) as Record<string, unknown>
    if (
      typeof adressetekst !== "string" ||
      typeof postnummer !== "string" ||
      typeof poststed !== "string" ||
      !adressetekst.trim() ||
      !/^\d{4}$/.test(postnummer) ||
      !poststed.trim()
    ) {
      continue
    }
    const nokkel = `${adressetekst.trim()}|${postnummer}`
    if (sett.has(nokkel)) {
      continue
    }
    sett.add(nokkel)
    forslag.push({ adresse: adressetekst.trim(), postnummer, poststed: vanligPoststed(poststed) })
    if (forslag.length === MAKS_FORSLAG) {
      break
    }
  }
  return forslag
}

import type { ITranslationModuleService, MedusaContainer } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { sprakFra, type Sprak } from "./tekster"

// NAVN OG FARGE PÅ KUNDENS SPRÅK (Marte 2026-12-28). Navnene i plantebiblioteket skrives på norsk og oversettes i
// Medusa-admin. Der oversettelsen mangler, skal ikke en svensk kunde se det norske navnet:
// - Arts- og slektsnavnet blir det latinske navnet. navn_latinsk sier at navnet som vises, er det latinske, så
//   butikken setter det i kursiv og ikke skriver det to ganger der det latinske navnet alt står.
// - Fritekstfargen på en sort («rosa og hvit») blir null. Butikken viser da fargegruppene, som den har tekster for.
// På norsk står alt som før, bortsett fra at et artsnavn som mangler, blir det latinske (som butikken viste før).
//
// «Oversatt» avgjøres av raden i Translation-modulen (tabellen translation: reference_id, locale_code og
// translations som JSON { felt: tekst }), slik Query gjør når den bytter ut tekstene med { locale }
// (applyTranslations i @medusajs/utils): et felt er oversatt når raden har en tekst for det som ikke er tom.
// Både Query og dette oppslaget leser radene med listTranslations, som tømmer feltene som ikke er slått på i
// translation_settings (entiteten er av, eller feltet står ikke i fields). Er oversettelsene av, er altså ingenting
// oversatt, og det latinske navnet og fargegruppen vises. Svaret stemmer slik alltid med teksten Query har satt inn.
// Teksten sammenlignes ikke med den norske: en dansk «Kornblomst» er en oversettelse selv om den er lik.

const fylt = (verdi: unknown): verdi is string => typeof verdi === "string" && verdi.trim() !== ""

export type Navnevalg = { norsk: boolean; oversatt: boolean }

// Regelen for arts- og slektsnavn. navn er det Query ga, altså oversettelsen når den finnes.
export function visNavn(navn: string | null, latinsk_navn: string, valg: Navnevalg) {
  const vist = (valg.norsk || valg.oversatt) && fylt(navn) ? navn : fylt(latinsk_navn) ? latinsk_navn : (navn ?? "")
  return { navn: vist, navn_latinsk: fylt(latinsk_navn) && vist === latinsk_navn }
}

// Regelen for fritekstfargen. null: vis fargegruppene.
export function visFarge(farge: string | null, valg: Navnevalg) {
  return valg.norsk || valg.oversatt ? farge : null
}

type Navngitt = { id: string; navn: string | null; latinsk_navn: string }
type Farget = { id: string; farge: string | null }

export type Navnevisning = {
  // Språket navnene vises på, til sorteringen.
  sprak: Sprak
  navn: (ting: Navngitt) => { navn: string; navn_latinsk: boolean }
  farge: (sort: Farget) => string | null
}

// Leser hvilke av tingene (art, slekt, sort) som er oversatt til språket, i ett kall, og gir regelen for hver.
// ider: id-ene til alt som skal vises. På norsk leses ingenting.
export async function lesNavnevisning(
  container: MedusaContainer,
  locale: string | undefined,
  ider: Iterable<string>
): Promise<Navnevisning> {
  const norsk = sprakFra(locale) === "nb"
  const unike = norsk || !locale ? [] : [...new Set(ider)]
  const rader = unike.length
    ? await container
        .resolve<ITranslationModuleService>(Modules.TRANSLATION)
        .listTranslations({ reference_id: unike, locale_code: locale }, { select: ["reference_id", "translations"] })
    : []
  const oversatte = new Map(rader.map((rad) => [rad.reference_id, rad.translations ?? {}]))
  const valg = (id: string, felt: string): Navnevalg => ({ norsk, oversatt: fylt(oversatte.get(id)?.[felt]) })
  return {
    sprak: sprakFra(locale),
    navn: (ting: Navngitt) => visNavn(ting.navn, ting.latinsk_navn, valg(ting.id, "navn")),
    farge: (sort: Farget) => visFarge(sort.farge, valg(sort.id, "farge")),
  }
}

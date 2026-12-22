"use server"

import { Bondevalg, folg } from "@lib/bk/folging"
import { FetchError } from "@medusajs/js-sdk"
import { getTranslations } from "next-intl/server"
import { widgetadresse } from "./adresser"

// FØLG fra widgeten på bondens egen nettside. Alltid uten innlogging: informasjonskapslene våre sendes ikke i en
// ramme på et annet nettsted, så adressen hun skriver, er den som følger. Medusa sender velkomsten med en gang, teller
// påmeldinger per besøkende (folging.ts sender adressen hennes med) og avviser når fella er fylt ut.
// Kilden i samtykket er widgetens adresse, så det synes at hun fulgte fra bondens egen nettside.

export type Widgetfolging = { handle: string; epost: string; valg: Bondevalg[]; nyhetsbrev: boolean; felle: string }

export async function folgFraWidget(inn: Widgetfolging): Promise<{ ok: true } | { feil: string }> {
  const t = await getTranslations("innebygd.folg")
  try {
    await folg({
      mal: { type: "bonde", handle: inn.handle },
      epost: inn.epost,
      valg: inn.valg,
      nyhetsbrev: inn.nyhetsbrev,
      kilde: widgetadresse(inn.handle, "folg"),
      felle: inn.felle || undefined,
    }, { anonym: true })
    return { ok: true }
  } catch (feil) {
    // Medusa forklarer hva som er feil (for mange på kort tid, en ugyldig adresse), oversatt med x-medusa-locale.
    if (feil instanceof FetchError && feil.status && feil.status >= 400 && feil.status < 500 && feil.message) {
      return { feil: feil.message }
    }
    return { feil: t("feilNa") }
  }
}

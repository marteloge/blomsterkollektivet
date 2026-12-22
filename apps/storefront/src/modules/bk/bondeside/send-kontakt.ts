"use server"

import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { klientIpHode } from "@lib/bk/klient-ip"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"

// «Ta kontakt» på bondens side. Meldingen blir en samtale i bondens innboks, og kunden får en e-post med lenken.
// Er kunden logget inn, sendes innloggingen med, så samtalen også står under Meldinger på Min side.
// Medusa teller meldinger per kunde (5 i timen), så kundens adresse sendes med (se klient-ip.ts).

export type Kontaktmelding = { navn: string; epost: string; emne: string; melding: string; felle?: string }

export async function sendKontakt(handle: string, inn: Kontaktmelding): Promise<{ ok: true } | { feil: string }> {
  const t = await getTranslations("bonde.kontakt")
  try {
    await sdk.client.fetch(`/store/bonder/${encodeURIComponent(handle)}/kontakt`, {
      method: "POST",
      body: { ...inn, felle: inn.felle || undefined },
      headers: {
        ...(await getAuthHeaders()),
        "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak],
        ...(await klientIpHode()),
      },
      cache: "no-store",
    })
    return { ok: true }
  } catch (feil) {
    // For mange fra kunden, eller for mange til bonden. Medusa sier hvilken, på kundens språk.
    if (feil instanceof FetchError && feil.status === 429) {
      return { feil: feil.message || t("forMange") }
    }
    // Medusa forklarer hva som er feil med det som er sendt (oversatt med x-medusa-locale).
    if (feil instanceof FetchError && feil.status && feil.status >= 400 && feil.status < 500) {
      return { feil: feil.message || t("feilInnhold") }
    }
    return { feil: t("feilNa") }
  }
}

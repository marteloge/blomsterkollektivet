"use server"

import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"
import { Land, Presisjon, Punkt } from "./kart-typer"

// KARTET OVER BØNDENE: oppslagene nettleseren trenger (postnummeret til «Nær meg») og nålen bonden ser og drar i
// admin (Besøk på /admin/siden). Server actions, så kallene går fra serveren med nøkkelen og innloggingen.

const sprakhode = async () => ({ "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] })

// Punktet for et postnummer, eller null når det ikke finnes. Kunden skriver det inn, så formen kontrolleres her.
export async function slaOppPostnummer(land: Land, nr: string): Promise<Punkt | null> {
  if (!/^\d{4,5}$/.test(nr) || !["NO", "SE", "DK"].includes(land)) {
    return null
  }
  try {
    const { postnummer } = await sdk.client.fetch<{ postnummer: Punkt }>(`/store/postnummer/${land}/${nr}`, {
      headers: await sprakhode(),
      cache: "force-cache",
      next: { revalidate: 86400 },
    })
    return { lat: postnummer.lat, lon: postnummer.lon }
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

export type Kartpunkt = Punkt & { presisjon: Presisjon; dratt: boolean }

// GET /store/bonde/punkt: nålen slik kundene ser den, og hvor den står med «Bare området».
export type Mittpunkt = {
  punkt: Kartpunkt | null
  omrade: Kartpunkt | null
  visning: "omrade" | "hele"
  postnummer: boolean
}

const feilmelding = async (feil: unknown) => {
  const t = await getTranslations("admin.handling")
  if (feil instanceof FetchError && feil.status && feil.status < 500) {
    return feil.status === 401 ? t("ikkeInnlogget") : feil.message
  }
  console.error("Kallet til Medusa for nålen gikk ikke:", feil)
  return t("gikkIkke")
}

export async function hentMittPunkt(): Promise<{ feil: string } | { punkt: Mittpunkt }> {
  try {
    const punkt = await sdk.client.fetch<Mittpunkt>("/store/bonde/punkt", {
      headers: { ...(await getAuthHeaders()), ...(await sprakhode()) },
      cache: "no-store",
    })
    return { punkt }
  } catch (feil) {
    return { feil: await feilmelding(feil) }
  }
}

// Bonden drar nålen. Bare når hun viser hele adressen, og høyst 50 km fra postnummerområdet (Medusa kontrollerer).
export async function flyttMittPunkt(lat: number, lon: number): Promise<{ feil: string } | { punkt: Kartpunkt }> {
  try {
    const { punkt } = await sdk.client.fetch<{ punkt: Kartpunkt }>("/store/bonde/punkt", {
      method: "POST",
      body: { lat, lon },
      headers: { ...(await getAuthHeaders()), ...(await sprakhode()) },
      cache: "no-store",
    })
    return { punkt }
  } catch (feil) {
    return { feil: await feilmelding(feil) }
  }
}

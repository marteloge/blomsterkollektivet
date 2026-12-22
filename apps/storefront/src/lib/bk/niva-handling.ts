"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"
import type { Abonnement } from "./niva"

// NIVÅET til bonden som er logget inn: /admin/abonnement og «Prøv Pro gratis ut sesongen». Språket sendes med, så
// feilmeldingene fra Medusa kommer på språket hun leser på.

const kall = async (method: "GET" | "POST", sti: string) => {
  const auth = await getAuthHeaders()
  return sdk.client.fetch<{ abonnement: Abonnement }>(sti, {
    method,
    body: method === "POST" ? {} : undefined,
    headers: { ...auth, "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] },
    cache: "no-store",
  })
}

// Null når ingen er logget inn, eller kontoen ikke hører til en godkjent bonde.
export async function hentAbonnement(): Promise<Abonnement | null> {
  const auth = await getAuthHeaders()
  if (!("authorization" in auth)) {
    return null
  }
  try {
    return (await kall("GET", "/store/bonde/abonnement")).abonnement
  } catch (feil) {
    if (feil instanceof FetchError && (feil.status === 401 || feil.status === 400)) {
      return null
    }
    throw feil
  }
}

// Starter prøven. En feil (prøven er brukt, hun har allerede Pro) blir en melding, ikke en feilside.
export async function startProvePro(): Promise<{ abonnement: Abonnement } | { feil: string }> {
  try {
    return await kall("POST", "/store/bonde/abonnement/prov-pro")
  } catch (feil) {
    const t = await getTranslations("admin.handling")
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.status === 401 ? t("ikkeInnlogget") : feil.message }
    }
    console.error("Kallet til Medusa for å prøve Pro gikk ikke:", feil)
    return { feil: t("gikkIkke") }
  }
}

"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"

// UTBETALING for bonden som er logget inn (/admin/utbetaling): kontoen hos Stripe, saldoen og de siste utbetalingene.
// Medusa henter alt fra Stripe (apps/backend/src/api/store/bonde/utbetaling). Butikken har ingen nøkler til Stripe.

export type Kontostatus = "ikke_koblet" | "pabegynt" | "venter" | "klar"
export type Kravdel = "person" | "foretak" | "bank" | "legitimasjon" | "vilkar" | "annet"
export type Droppantall = { dropp: string; antall: number }

export type Utbetaling = {
  stripe: { pa: boolean; test: boolean }
  status: Kontostatus
  krav: { deler: Kravdel[]; feil: string[]; venter_pa_stripe: boolean } | null
  // Bare når kontoen er klar og Stripe svarte. Beløpene er i kroner.
  saldo: {
    valuta: string
    // Står på kontoen hos Stripe, med bestillingene som ikke er merket sendt, per dropp.
    holdes: number
    holdes_ordre: Droppantall[]
    pa_vei: number
    utbetalt_i_ar: { belop: number; antall: number }
    konto_siste: string | null
    // status er Stripes: pending, in_transit, paid, failed, canceled.
    utbetalinger: { id: string; belop: number; dato: string; status: string; ordre: Droppantall[] }[]
  } | null
  stripe_svarte: boolean
  // Nivået hennes og andelen vår av plantesalget i et dropp, i prosent.
  niva: "gratis" | "pro" | "premium"
  andel_dropp: number
  // Administrator har fritatt bonden for andelen vår. Da er andel_dropp 0.
  uten_andel: boolean
}

const hode = async () => ({ ...(await getAuthHeaders()), "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] })

// Null når ingen er logget inn, eller kontoen ikke hører til en godkjent bonde.
export async function hentUtbetaling(): Promise<Utbetaling | null> {
  const auth = await getAuthHeaders()
  if (!("authorization" in auth)) {
    return null
  }
  try {
    return await sdk.client.fetch<Utbetaling>("/store/bonde/utbetaling", { headers: await hode(), cache: "no-store" })
  } catch (feil) {
    if (feil instanceof FetchError && (feil.status === 401 || feil.status === 400)) {
      return null
    }
    throw feil
  }
}

// «Koble til» og «Fortsett» gir lenken til Stripes skjema, «Åpne Stripe-oversikten» lenken inn i oversikten.
// En feil blir en melding under knappen, på språket hun leser på.
async function lenke(sti: string): Promise<{ url: string } | { feil: string }> {
  try {
    return await sdk.client.fetch<{ url: string }>(sti, { method: "POST", body: {}, headers: await hode(), cache: "no-store" })
  } catch (feil) {
    const t = await getTranslations("admin.handling")
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.status === 401 ? t("ikkeInnlogget") : feil.message }
    }
    console.error("Kallet til Medusa for utbetalingen gikk ikke:", feil)
    return { feil: t("gikkIkke") }
  }
}

export async function kobleTilStripe() {
  return lenke("/store/bonde/utbetaling")
}

export async function apneStripeOversikt() {
  return lenke("/store/bonde/utbetaling/oversikt")
}

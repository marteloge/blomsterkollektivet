"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"
import { Kodeutsending, Rabattkort } from "./typer"

// BONDENS RABATTKODE for sluttsalget (kortet «Sluttsalg og rabattkode» på /admin/dropp/<dropp>). Reglene holdes av
// Medusa (apps/backend/src/workflows/dropp/rabattkode.ts og send-rabattkode.ts), og meldingene derfra er skrevet for
// bonden.

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/

async function kall<T>(handle: string, sti: string, metode: "GET" | "POST" | "DELETE", body?: object): Promise<{ feil: string } | T> {
  const t = await getTranslations("admin.handling")
  if (!HANDLE.test(handle)) {
    return { feil: t("gikkIkke") }
  }
  try {
    return await sdk.client.fetch<T>(`/store/bonde/dropp/${handle}/${sti}`, {
      method: metode,
      ...(body ? { body } : {}),
      headers: { ...(await getAuthHeaders()), "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] },
      cache: "no-store",
    })
  } catch (feil) {
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.status === 401 ? t("ikkeInnlogget") : feil.message }
    }
    console.error(`Rabattkoden i ${handle} gikk ikke:`, feil)
    return { feil: t("gikkIkke") }
  }
}

// Kortet, med regnestykket regnet med prosenten hun skriver inn før koden er laget.
export async function hentRabattkort(handle: string, prosent?: number): Promise<{ feil: string } | { rabattkort: Rabattkort }> {
  return kall(handle, `rabattkode${prosent ? `?prosent=${Math.round(prosent)}` : ""}`, "GET")
}

export async function lagRabattkode(
  handle: string,
  kode: { kode: string; prosent: number; hvem: "alle" | "kjopere" }
): Promise<{ feil: string } | { rabattkort: Rabattkort }> {
  return kall(handle, "rabattkode", "POST", kode)
}

// Koden slutter å virke med en gang, og kan ikke slås på igjen.
export async function stoppRabattkode(handle: string): Promise<{ feil: string } | { rabattkort: Rabattkort }> {
  return kall(handle, "rabattkode", "DELETE")
}

// Hvor mange som får e-posten med koden, og når den ble sendt. utsending er null uten kode i bruk.
export async function hentKodeutsending(handle: string): Promise<{ feil: string } | { utsending: Kodeutsending | null }> {
  return kall(handle, "rabattkode/send", "GET")
}

// Sender koden på e-post til dem som har sagt ja. Hver gruppe får den én gang.
export async function sendRabattkode(handle: string): Promise<{ feil: string } | { utsending: Kodeutsending | null }> {
  return kall(handle, "rabattkode/send", "POST")
}

"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"
import { cookies } from "next/headers"
import { klientIpHode } from "./klient-ip"
import { Nykonto, opprettKonto } from "./konto"
import { Planlagtbrett } from "./typer"

// PLANLEGG BRETTET: brettet kunden lagrer før droppet åpner (apps/backend/src/workflows/brett/planlagt-brett.ts).
// Nettleseren husker nøkkelen til brettet i en informasjonskapsel per dropp, som brettet selv (brettkake.ts). Er hun
// logget inn, finner Medusa brettet på kontoen også uten nøkkelen.

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const KAKE = "_bk_plan_"
const kake = (dropp: string) => `${KAKE}${dropp}`
const sti = (dropp: string, nokkel?: string) =>
  `/store/dropp/${dropp}/planlagt-brett${nokkel ? `?nokkel=${encodeURIComponent(nokkel)}` : ""}`

const hoder = async () => ({
  ...(await getAuthHeaders()),
  "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak],
})

// Brettet hun har lagret i droppet: med nøkkelen fra lenken i e-posten, ellers den nettleseren husker, ellers kontoens.
// Null når hun ikke har lagret noe.
export async function hentPlanlagtBrett(dropp: string, nokkel?: string): Promise<Planlagtbrett | null> {
  if (!HANDLE.test(dropp)) {
    return null
  }
  const valgt = nokkel || (await cookies()).get(kake(dropp))?.value
  const headers = await hoder()
  // Uten nøkkel og uten innlogging finnes det ikke noe å hente.
  if (!valgt && !("authorization" in headers)) {
    return null
  }
  try {
    return (await sdk.client.fetch<{ plan: Planlagtbrett }>(sti(dropp, valgt), { headers, cache: "no-store" })).plan
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

export type Lagring = { epost?: string; linjer: { vare_id: string; antall: number }[]; samtykke: string; felle?: string }
export type Lagresvar = { epost: string } | { feil: string; glemt?: boolean }

// Lagrer brettet. Første gang med e-posten (eller kontoen), etter det med nøkkelen nettleseren husker.
// Medusa teller lagringer per besøkende, så hennes adresse sendes med (klient-ip.ts).
export async function lagrePlanlagtBrett(dropp: string, lagring: Lagring): Promise<Lagresvar> {
  const t = await getTranslations("dropp.planlegg")
  if (!HANDLE.test(dropp) || !Array.isArray(lagring.linjer)) {
    return { feil: t("feil") }
  }
  const kaker = await cookies()
  const nokkel = kaker.get(kake(dropp))?.value
  try {
    const { plan } = await sdk.client.fetch<{ plan: { nokkel: string | null; epost: string | null } }>(sti(dropp), {
      method: "POST",
      headers: { ...(await hoder()), ...(await klientIpHode()) },
      body: { ...lagring, epost: lagring.epost || undefined, nokkel },
      cache: "no-store",
    })
    if (plan.nokkel) {
      kaker.set(kake(dropp), plan.nokkel, {
        maxAge: 60 * 60 * 24 * 60,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      })
    }
    return { epost: plan.epost ?? "" }
  } catch (feil) {
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      // Nøkkelen pekte på et brett som er slettet. Da glemmes den, og hun skriver e-posten på nytt.
      if (feil.status === 404 && nokkel) {
        kaker.delete(kake(dropp))
        return { feil: feil.message, glemt: true }
      }
      return { feil: feil.message }
    }
    return { feil: t("feil") }
  }
}

// «Lagre brettet» uten konto åpner kontovinduet (modules/bk/dropp/kontovindu.tsx): kontoen lages, hun logges inn, og
// brettet lagres på kontoen, i ett. Går kontoen ikke (adressen er i bruk, passordet er for kort), lagres ingenting.
export async function lagKontoOgLagreBrett(
  dropp: string,
  konto: Nykonto,
  lagring: Omit<Lagring, "epost">
): Promise<Lagresvar> {
  const feil = await opprettKonto(konto)
  if (feil) {
    return { feil }
  }
  // Innloggingen er satt i denne forespørselen, så Medusa lagrer brettet på kontoen uten e-post i skjemaet.
  return lagrePlanlagtBrett(dropp, lagring)
}

// Sletter brettet: fra brettet på droppsiden (nøkkelen i nettleseren eller kontoen) eller fra lenken i e-posten.
export async function slettPlanlagtBrett(dropp: string, nokkel?: string): Promise<{ ok: true } | { feil: string }> {
  const t = await getTranslations("dropp.planlegg")
  if (!HANDLE.test(dropp)) {
    return { feil: t("feil") }
  }
  const kaker = await cookies()
  try {
    await sdk.client.fetch(sti(dropp, nokkel || kaker.get(kake(dropp))?.value), {
      method: "DELETE",
      headers: await hoder(),
      cache: "no-store",
    })
  } catch (feil) {
    // Er det borte alt, er det som hun ville.
    if (!(feil instanceof FetchError && feil.status === 404)) {
      return { feil: t("feil") }
    }
  }
  if (!nokkel || kaker.get(kake(dropp))?.value === nokkel) {
    kaker.delete(kake(dropp))
  }
  return { ok: true }
}

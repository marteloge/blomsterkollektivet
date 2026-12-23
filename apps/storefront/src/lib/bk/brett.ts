"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { getLocale, getTranslations } from "next-intl/server"
import { cookies } from "next/headers"
import { bestillingskake, brettkake as kake, lesBestillingskake, settBrettkake } from "./brettkake"
import { klientIpHode } from "./klient-ip"
import { Brett } from "./typer"

// BRETTET er kundens handlekurv i ett dropp. Den ligger i Medusa, og nettleseren husker bare hvilken som er hennes,
// i en informasjonskapsel per dropp. Reglene (hele enheter, lager, rabatt) holdes av Medusa.
//
// Har kunden alt en bestilling i droppet, blir det nye brettet et tillegg til den, uten ny frakt: for den innloggede
// kunden gjør Medusa det selv, og ellers bruker vi bestillingen nettleseren husker (brettkake.ts).

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const finnesIkke = (feil: unknown) => feil instanceof FetchError && feil.status === 404

const les = async (id: string) =>
  (await sdk.client.fetch<{ brett: Brett }>(`/store/brett/${encodeURIComponent(id)}`, { cache: "no-store" })).brett

const sett = async (id: string, vare_id: string, antall: number) =>
  (
    await sdk.client.fetch<{ brett: Brett }>(`/store/brett/${encodeURIComponent(id)}/varer`, {
      method: "POST",
      body: { vare_id, antall },
      cache: "no-store",
    })
  ).brett

// Brettet kunden har i droppet, eller null hvis hun ikke har lagt noe på det ennå.
export async function hentBrett(dropp: string): Promise<Brett | null> {
  const id = HANDLE.test(dropp) ? (await cookies()).get(kake(dropp))?.value : undefined
  if (!id) {
    return null
  }
  try {
    return await les(id)
  } catch (feil) {
    // Brettet er kjøpt eller finnes ikke lenger. Da starter kunden på et nytt neste gang hun legger til noe.
    if (finnesIkke(feil)) {
      return null
    }
    throw feil
  }
}

// Setter hvor mye kunden har av én vare: antall plugger for en sort, antall pakker for en pakke.
// Svaret er hele brettet etter endringen, eller meldingen fra Medusa hvis endringen bryter en regel.
export async function settAntall(
  dropp: string,
  vare_id: string,
  antall: number
): Promise<{ brett: Brett } | { feil: string }> {
  if (!HANDLE.test(dropp) || typeof vare_id !== "string" || !Number.isInteger(antall) || antall < 0) {
    return { feil: (await getTranslations("dropp"))("server.ugyldig") }
  }
  const kaker = await cookies()
  const hoder = { ...(await getAuthHeaders()), "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] }
  const tillegg = async () => {
    const bestilling = lesBestillingskake(kaker, dropp)
    if (!bestilling) {
      return null
    }
    try {
      return (
        await sdk.client.fetch<{ brett: Brett }>(`/store/bestilling/${encodeURIComponent(bestilling.id)}/tillegg`, {
          method: "POST",
          headers: hoder,
          body: { nokkel: bestilling.nokkel },
          cache: "no-store",
        })
      ).brett
    } catch (feil) {
      // Bestillingen er pakket, droppet er stengt, eller hun må logge inn. Da er det et vanlig brett som gjelder.
      if (feil instanceof FetchError && feil.status && feil.status < 500) {
        kaker.delete(bestillingskake(dropp))
        return null
      }
      throw feil
    }
  }
  const nytt = async () => {
    const brett =
      (await tillegg()) ??
      (await sdk.client.fetch<{ brett: Brett }>(`/store/dropp/${dropp}/brett`, { method: "POST", headers: hoder, cache: "no-store" }))
        .brett
    settBrettkake(kaker, dropp, brett.id)
    return brett.id
  }
  try {
    const id = kaker.get(kake(dropp))?.value
    try {
      return { brett: await sett(id ?? (await nytt()), vare_id, antall) }
    } catch (feil) {
      // Kapselen pekte på et brett som er kjøpt eller borte. Start et nytt og prøv én gang til.
      if (id && finnesIkke(feil)) {
        return { brett: await sett(await nytt(), vare_id, antall) }
      }
      throw feil
    }
  } catch (feil) {
    // Brudd på en regel i droppet: meldingen er skrevet for kunden.
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.message }
    }
    throw feil
  }
}

// Legger bondens rabattkode på brettet, eller tar den bort (kode null). Koden virker bare i sluttsalget, og Medusa
// sier hvorfor når den ikke gjelder: meldingen er skrevet for kunden og vises ved feltet. Svaret er hele brettet.
export async function settRabattkode(dropp: string, kode: string | null): Promise<{ brett: Brett } | { feil: string }> {
  const id = HANDLE.test(dropp) ? (await cookies()).get(kake(dropp))?.value : undefined
  if (!id || (kode !== null && (typeof kode !== "string" || kode.length > 40))) {
    return { feil: (await getTranslations("dropp"))("server.ugyldig") }
  }
  try {
    const brett = (
      await sdk.client.fetch<{ brett: Brett }>(`/store/brett/${encodeURIComponent(id)}/rabattkode`, {
        method: kode === null ? "DELETE" : "POST",
        // Medusa teller forsøk per avsender, så kundens adresse sendes med (klient-ip.ts).
        headers: { ...(await klientIpHode()), "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] },
        ...(kode === null ? {} : { body: { kode } }),
        cache: "no-store",
      })
    ).brett
    return { brett }
  } catch (feil) {
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.message }
    }
    throw feil
  }
}

export type Pamelding = { epost: string; hvem: "jobb" | "hobby"; onske?: string; felle?: string }

// Nyhetsbrevet på forsiden. Andre trinn sender adressen og valget på nytt sammen med ønsket, så tjeneren trenger ingen økt.
export async function meldPaNyhetsbrev(pamelding: Pamelding): Promise<{ ok: true } | { feil: string }> {
  const t = await getTranslations("forside.nyhetsbrev")
  try {
    // Medusa teller påmeldinger per avsender i timen, så kundens adresse sendes med (se klient-ip.ts).
    // Språket sendes med, så velkomst-e-posten kommer på språket hun meldte seg på.
    await sdk.client.fetch("/store/varsel", {
      method: "POST",
      body: pamelding,
      headers: { ...(await klientIpHode()), "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] },
      cache: "no-store",
    })
    return { ok: true }
  } catch (feil) {
    // Tjeneren avviser bare det som er sendt inn, og det eneste kunden kan rette på, er adressen.
    if (feil instanceof FetchError && feil.status && feil.status >= 400 && feil.status < 500) {
      return { feil: t("feilEpost") }
    }
    return { feil: t("feilNa") }
  }
}

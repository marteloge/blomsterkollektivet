"use server"

import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"
import { klientIpHode } from "./klient-ip"

// PÅMELDING til kurs og andre hendelser hos bonden (bolk 4). Kallene til Medusa, som server actions der kunden eller
// bonden gjør noe. En feil blir en melding (ferdig oversatt av Medusa med x-medusa-locale), så det hun har skrevet,
// blir stående. Formen på påmeldingen er den samme som i apps/backend/src/workflows/pamelding/skjema.ts.

export type Pameldingsinn = {
  dato: string
  navn: string
  epost: string
  antall: number
  telefon?: string
  melding?: string
  felle?: string
}

// GET /store/pamelding/:nokkel
export type MinPamelding = {
  navn: string
  epost: string
  telefon: string | null
  antall: number
  melding: string | null
  dato: string
  status: "pameldt" | "avmeldt"
  avmeldt_av: "deltaker" | "bonde" | null
  // «avlyst»: bonden slettet hendelsen, eller dagen ble borte da hun endret datoene.
  avmeldt_grunn: "avlyst" | null
  kan_avmelde: boolean
  hendelse: {
    id: string
    type: string
    tittel: string
    fra: string | null
    til: string | null
    sted: "hagen" | "annet"
    sted_tekst: string | null
    pris: string | null
  } | null
  bonde: { handle: string; merke: string; navn: string; sted: string | null } | null
}

// GET /store/bonde/pameldinger
export type Pameldingsrad = {
  id: string
  navn: string
  epost: string
  telefon: string | null
  antall: number
  melding: string | null
  status: "pameldt" | "avmeldt"
  avmeldt_av: "deltaker" | "bonde" | null
  // «avlyst»: bonden slettet hendelsen, eller dagen ble borte da hun endret datoene.
  avmeldt_grunn: "avlyst" | null
  created_at: string
}
export type Pameldingsgang = { dato: string; over: boolean; pameldte: number; pameldinger: Pameldingsrad[] }
export type Pameldingshendelse = {
  id: string
  type: string
  tittel: string
  fra: string | null
  til: string | null
  gjentas: "nei" | "uke" | "maned"
  plasser: number | null
  pamelding: "ingen" | "lenke" | "her"
  ganger: Pameldingsgang[]
}

const sprakhode = async () => ({ "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] })

// Meldingen fra Medusa når den er skrevet for kunden (4xx), ellers en generell.
async function feilmelding(feil: unknown) {
  const t = await getTranslations("pamelding.feil")
  if (feil instanceof FetchError && feil.status === 429) {
    return t("forMange")
  }
  if (feil instanceof FetchError && feil.status === 401) {
    return t("ikkeInnlogget")
  }
  if (feil instanceof FetchError && feil.status && feil.status >= 400 && feil.status < 500 && feil.message) {
    return feil.message
  }
  console.error("Kallet til Medusa for påmelding gikk ikke:", feil)
  return t("gikkIkke")
}

// Påmelding fra bondens side, dialogen eller /bonde/<handle>/pamelding/<id>. Medusa teller påmeldinger per avsender,
// så kundens adresse sendes med i x-bk-klient-ip (kallet går fra butikkens tjener). Er hun logget inn, sendes
// innloggingen med, så påmeldingen hører til kontoen hennes.
export async function meldPa(
  handle: string,
  hendelseId: string,
  inn: Pameldingsinn,
): Promise<{ nokkel: string | null } | { feil: string }> {
  try {
    const svar = await sdk.client.fetch<{ nokkel: string | null }>(
      `/store/bonder/${encodeURIComponent(handle)}/hendelser/${encodeURIComponent(hendelseId)}/pamelding`,
      {
        method: "POST",
        body: {
          ...inn,
          telefon: inn.telefon || undefined,
          melding: inn.melding || undefined,
          felle: inn.felle || undefined,
        },
        headers: { ...(await getAuthHeaders()), ...(await sprakhode()), ...(await klientIpHode()) },
        cache: "no-store",
      },
    )
    return { nokkel: svar.nokkel }
  } catch (feil) {
    return { feil: await feilmelding(feil) }
  }
}

// Påmeldingen med lenken fra e-posten. Null når nøkkelen ikke finnes.
export async function hentPamelding(nokkel: string) {
  try {
    const svar = await sdk.client.fetch<{ pamelding: MinPamelding }>(`/store/pamelding/${encodeURIComponent(nokkel)}`, {
      headers: await sprakhode(),
      cache: "no-store",
    })
    return svar.pamelding
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

export async function avmeld(nokkel: string): Promise<{ pamelding: MinPamelding } | { feil: string }> {
  try {
    return await sdk.client.fetch<{ pamelding: MinPamelding }>(`/store/pamelding/${encodeURIComponent(nokkel)}`, {
      method: "POST",
      body: {},
      headers: await sprakhode(),
      cache: "no-store",
    })
  } catch (feil) {
    return { feil: await feilmelding(feil) }
  }
}

// Bondens liste. Null når ingen er logget inn, eller kontoen ikke hører til en godkjent bonde.
export async function hentPameldinger() {
  const auth = await getAuthHeaders()
  if (!("authorization" in auth)) {
    return null
  }
  try {
    const svar = await sdk.client.fetch<{ hendelser: Pameldingshendelse[] }>("/store/bonde/pameldinger", {
      headers: { ...auth, ...(await sprakhode()) },
      cache: "no-store",
    })
    return svar.hendelser
  } catch (feil) {
    if (feil instanceof FetchError && (feil.status === 401 || feil.status === 400)) {
      return null
    }
    throw feil
  }
}

export async function avmeldSomBonde(id: string): Promise<{ hendelser: Pameldingshendelse[] } | { feil: string }> {
  try {
    return await sdk.client.fetch<{ hendelser: Pameldingshendelse[] }>(
      `/store/bonde/pameldinger/${encodeURIComponent(id)}/avmeld`,
      {
        method: "POST",
        body: {},
        headers: { ...(await getAuthHeaders()), ...(await sprakhode()) },
        cache: "no-store",
      },
    )
  } catch (feil) {
    return { feil: await feilmelding(feil) }
  }
}

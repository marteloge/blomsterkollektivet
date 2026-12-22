"use server"

import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"

// KOBLE TIL KI (/admin/ki og /admin/koble-til, docs/api-og-mcp.md). Medusa er autorisasjonsserveren og avgjør alt:
// om nivået gir MCP, hvilke tilganger som finnes, og hva som er gyldig. Her hentes og sendes bare det bonden ser og
// velger. Se apps/backend/src/lib/oauth.ts.

// GET /store/bonde/koble-til
export type Foresporsel = {
  id: string
  klient: { navn: string; type: "dcr" | "cimd"; vert: string | null; klient_uri: string | null }
  redirect_vert: string
  lokal: boolean
  tilganger: string[]
}
export type Samtykkegrunnlag = { foresporsel: Foresporsel; premium: boolean; persontilganger: string[] }

// GET /store/bonde/tilkoblinger
export type Tilkobling = {
  id: string
  klientnavn: string
  redirect_vert: string
  tilganger: string[]
  opprettet: string
  sist_brukt: string | null
}
export type Tilkoblinger = { tilkoblinger: Tilkobling[]; adresse: string; premium: boolean }

const kall = async <T>(sti: string, method: "GET" | "POST" = "GET", body?: object) =>
  sdk.client.fetch<T>(sti, {
    method,
    body: method === "POST" ? body ?? {} : undefined,
    headers: { ...(await getAuthHeaders()), "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] },
    cache: "no-store",
  })

// Null når forespørselen ikke finnes, er brukt eller gått ut. «logg-inn» når innloggingen er borte.
export async function hentSamtykke(id: string): Promise<Samtykkegrunnlag | null | "logg-inn"> {
  try {
    return await kall<Samtykkegrunnlag>(`/store/bonde/koble-til?foresporsel=${encodeURIComponent(id)}`)
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    if (feil instanceof FetchError && feil.status === 401) {
      return "logg-inn"
    }
    throw feil
  }
}

export async function hentTilkoblinger(): Promise<Tilkoblinger | null> {
  try {
    return await kall<Tilkoblinger>("/store/bonde/tilkoblinger")
  } catch (feil) {
    if (feil instanceof FetchError && (feil.status === 401 || feil.status === 400)) {
      return null
    }
    throw feil
  }
}

// En feil fra Medusa (nivået, en forespørsel som er gått ut) blir en melding, ikke en feilside.
async function somMelding(feil: unknown) {
  const t = await getTranslations("admin.handling")
  if (feil instanceof FetchError && feil.status && feil.status < 500) {
    return { feil: feil.status === 401 ? t("ikkeInnlogget") : feil.message }
  }
  console.error("Kallet til Medusa for Koble til KI gikk ikke:", feil)
  return { feil: t("gikkIkke") }
}

// Svaret på forespørselen. Gir adressen hun sendes videre til: tilbake til KI-tjenesten, med koden eller med avslaget.
export async function svarPaForesporsel(foresporsel: string, svar: "godkjenn" | "avvis", tilganger: string[]) {
  try {
    return await kall<{ adresse: string }>("/store/bonde/koble-til", "POST", { foresporsel, svar, tilganger })
  } catch (feil) {
    return somMelding(feil)
  }
}

export async function kobleFra(id: string) {
  try {
    return await kall<{ tilkoblinger: Tilkobling[] }>(
      `/store/bonde/tilkoblinger/${encodeURIComponent(id)}/trekk-tilbake`,
      "POST"
    )
  } catch (feil) {
    return somMelding(feil)
  }
}

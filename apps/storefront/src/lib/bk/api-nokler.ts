"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"

// API-NØKLENE til bonden som er logget inn (/admin/api). Medusa avgjør alt: om nivået gir API-et, hvor mange nøkler
// hun kan ha og hvilke tilganger som finnes. Språket sendes med, så feilmeldingene kommer på språket hun leser på.

// Tilgangene som kan velges i dag, som TILGANGER i apps/backend/src/modules/bondeapi/models/felles.ts.
export type Tilgang =
  | "side:les"
  | "side:skriv"
  | "hendelser:les"
  | "hendelser:skriv"
  | "dropp:les"
  | "dropp:soknad"
  | "foresporsler:les"
  | "ordre:les"
  | "ordre:oppdater"
  // Vurderingene (bolk 5)
  | "vurderinger:les"
  | "vurderinger:svar"

export type ApiNokkel = {
  id: string
  navn: string
  prefiks: string
  tilganger: Tilgang[]
  sist_brukt_at: string | null
  created_at: string
  tilbakekalt_at: string | null
}

// En hendelse lagt inn med en nøkkel. E-posten til følgerne venter på at hun bekrefter.
export type Ventende = { hendelse_id: string; tittel: string; dato: string; fra: string | null; epost_sendes: boolean }

export type Nokkeloversikt = { nokler: ApiNokkel[]; venter: Ventende[]; api: boolean; tilganger: Tilgang[]; maks: number }

export type Loggrad = {
  id: string
  tid: string
  kilde: "bakrommet" | "api" | "mcp"
  nokkel: { id: string; navn: string | null; prefiks: string | null } | null
  handling: string
  mal_type: string
  mal_id: string | null
}

const kall = async <T>(sti: string, method: "GET" | "POST" = "GET", body?: object) =>
  sdk.client.fetch<T>(sti, {
    method,
    body: method === "POST" ? body ?? {} : undefined,
    headers: { ...(await getAuthHeaders()), "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] },
    cache: "no-store",
  })

// Null når ingen er logget inn, eller kontoen ikke hører til en godkjent bonde.
export async function hentNokler(): Promise<Nokkeloversikt | null> {
  try {
    return await kall<Nokkeloversikt>("/store/bonde/api-nokler")
  } catch (feil) {
    if (feil instanceof FetchError && (feil.status === 401 || feil.status === 400)) {
      return null
    }
    throw feil
  }
}

export async function hentLogg(etter?: string): Promise<{ logg: Loggrad[]; neste: string | null } | null> {
  try {
    const sporring = etter ? `?limit=20&etter=${encodeURIComponent(etter)}` : "?limit=20"
    const { logg, neste } = await kall<{ logg: Loggrad[]; neste: string | null }>(
      `/store/bonde/api-nokler/logg${sporring}`
    )
    // for og etter (innholdet som ble endret) trengs ikke i listen.
    return {
      logg: logg.map(({ id, tid, kilde, nokkel, handling, mal_type, mal_id }) => ({
        id,
        tid,
        kilde,
        nokkel,
        handling,
        mal_type,
        mal_id,
      })),
      neste,
    }
  } catch (feil) {
    if (feil instanceof FetchError && (feil.status === 401 || feil.status === 400)) {
      return null
    }
    throw feil
  }
}

// En feil fra Medusa (nivået, taket på nøkler) blir en melding, ikke en feilside.
async function somMelding(feil: unknown) {
  const t = await getTranslations("admin.handling")
  if (feil instanceof FetchError && feil.status && feil.status < 500) {
    return { feil: feil.status === 401 ? t("ikkeInnlogget") : feil.message }
  }
  console.error("Kallet til Medusa for API-nøklene gikk ikke:", feil)
  return { feil: t("gikkIkke") }
}

// Svaret har hele nøkkelen. Den vises én gang og lagres ingen steder.
export async function lagNokkel(navn: string, tilganger: Tilgang[]) {
  try {
    const svar = await kall<{ nokkel: string; nokler: ApiNokkel[] }>("/store/bonde/api-nokler", "POST", {
      navn,
      tilganger,
    })
    return { nokkel: svar.nokkel, nokler: svar.nokler }
  } catch (feil) {
    return somMelding(feil)
  }
}

export async function trekkTilbake(id: string) {
  try {
    return await kall<{ nokler: ApiNokkel[] }>(`/store/bonde/api-nokler/${encodeURIComponent(id)}/tilbakekall`, "POST")
  } catch (feil) {
    return somMelding(feil)
  }
}

export async function bekreftHendelse(hendelse_id: string) {
  try {
    return await kall<{ epost_sendt: boolean; venter: Ventende[] }>(
      `/store/bonde/api-nokler/venter/${encodeURIComponent(hendelse_id)}/bekreft`,
      "POST"
    )
  } catch (feil) {
    return somMelding(feil)
  }
}

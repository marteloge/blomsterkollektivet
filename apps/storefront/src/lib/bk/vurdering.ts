"use server"

import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"

// VURDERINGER (bolk 5, docs/vurderinger.md): skjemaet fra e-posten (/vurdering/<lenke>), bondens innboks
// (/admin/vurderinger) og omtalene på siden hennes. Kallene til Medusa, som server actions der kunden eller bonden
// gjør noe. En feil blir en melding (ferdig oversatt av Medusa med x-medusa-locale), så det hun har skrevet, står.
// Formene er de samme som i apps/backend/src/lib/vurdering.ts og src/workflows/vurdering/skjema.ts.

export type Gjelder = "bonde" | "sort" | "kurs" | "hendelse"
export type Syn = "side" | "bonde" | "begge"
export type Aspekt = "pakking" | "levering" | "svar"
export type Framsvar = "fin" | "medtatt" | "nei"
export type Meldegrunn = "personlig" | "hets" | "ikkekjop" | "annet"
export type Fordeling = Record<"1" | "2" | "3" | "4" | "5", number>

// GET /store/vurdering/:lenke
export type Vurderingsskjema = {
  runde: "pakke" | "blomstring" | "kurs" | "hendelse"
  // ny: hun kan skrive. endre: hun har sendt og kan endre til fristen. lest: fristen er ute. utlopt: for gammel.
  status: "ny" | "endre" | "lest" | "utlopt"
  frist: string | null
  kildenavn: string
  kildemaned: string | null
  fornavn: string
  sted: string
  bonde: {
    handle: string
    merke: string
    navn: string
    sted: string | null
    bilde: string | null
    bilde_fokus: string | null
    bilde_zoom: number | null
  } | null
  kort: {
    type: Gjelder
    id: string
    navn: string
    bilde: string | null
    blomstring: { fra: number | null; til: number | null } | null
  }[]
  sorter: { id: string; navn: string; bilde: string | null }[]
  framkomst: { sort_id: string; navn: string; svar: Framsvar; tekst: string | null }[] | null
  sendt: {
    gjelder_type: Gjelder
    gjelder_id: string
    stjerner: number
    syn: Syn
    aspekter: Aspekt[]
    tekst_offentlig: string | null
    tekst_privat: string | null
    bilder: string[]
    status: "synlig" | "meldt" | "fjernet"
    fjernet_grunn: string | null
    svar: string | null
  }[]
}

export type Vurderingsinn = {
  fornavn: string
  sted: string
  kort: {
    gjelder_type: Gjelder
    gjelder_id: string
    stjerner: number
    syn: Syn
    aspekter: Aspekt[]
    tekst_offentlig?: string
    tekst_privat?: string
    bilder: string[]
  }[]
  framkomst: { sort_id: string; svar: Framsvar; tekst?: string }[]
}

// Omtalene på siden til bonden (GET /store/bonder/:handle, «omtaler»).
export type Omtale = {
  id: string
  gjelder_type: Gjelder
  gjelder_navn: string
  sort: { portrett: string | null; slekt: string | null; handle: string } | null
  aspekter: Aspekt[]
  stjerner: number
  tekst: string | null
  bilder: string[]
  navn: string
  kilde: { type: "ordre" | "pamelding"; navn: string; maned: string | null }
  dato: string
  svar: { tekst: string; endret: boolean } | null
}
export type Omtaler = {
  antall: number
  snitt: number | null
  fordeling: Fordeling
  telling: Record<Gjelder, number>
  omtaler: Omtale[]
}

// GET /store/bonde/vurderinger
export type Innboksrad = {
  id: string
  vurdering_id: string
  slag: "omtale" | "privat"
  gjelder_type: Gjelder
  gjelder_navn: string
  sort: { portrett: string | null } | null
  aspekter: Aspekt[]
  stjerner: number
  navn: string
  kilde: { type: "ordre" | "pamelding"; navn: string; maned: string | null }
  dato: string
  endret: string | null
  tekst: string | null
  bilder: string[]
  ny: boolean
  koblet: string | null
  svar: { tekst: string; dato: string; endret: boolean } | null
  epostsvar?: { tekst: string; dato: string }[]
  meldt: { dato: string; status: "apen" | "fjernet" | "beholdt"; grunn: Meldegrunn } | null
  framkomst: { sort_id: string; navn: string; svar: Framsvar; tekst: string | null }[]
}
export type Innboks = {
  antall: number
  snitt: number | null
  fordeling: Fordeling
  nye: number
  vurderinger: Innboksrad[]
}

const sprakhode = async () => ({ "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] })

async function feilmelding(feil: unknown) {
  const t = await getTranslations("vurdering.feil")
  if (feil instanceof FetchError && feil.status === 401) {
    return t("ikkeInnlogget")
  }
  if (feil instanceof FetchError && feil.status && feil.status >= 400 && feil.status < 500 && feil.message) {
    return feil.message
  }
  console.error("Kallet til Medusa for vurdering gikk ikke:", feil)
  return t("gikkIkke")
}

// Skjemaet med lenken fra e-posten. Null når lenken ikke stemmer.
export async function hentVurdering(lenke: string) {
  try {
    const svar = await sdk.client.fetch<{ vurdering: Vurderingsskjema }>(`/store/vurdering/${encodeURIComponent(lenke)}`, {
      headers: await sprakhode(),
      cache: "no-store",
    })
    return svar.vurdering
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

export async function sendVurdering(
  lenke: string,
  inn: Vurderingsinn
): Promise<{ vurdering: Vurderingsskjema } | { feil: string }> {
  try {
    return await sdk.client.fetch<{ vurdering: Vurderingsskjema }>(`/store/vurdering/${encodeURIComponent(lenke)}`, {
      method: "POST",
      body: inn,
      headers: await sprakhode(),
      cache: "no-store",
    })
  } catch (feil) {
    return { feil: await feilmelding(feil) }
  }
}

export async function avmeldVurderingsepost(lenke: string): Promise<{ ok: true } | { feil: string }> {
  try {
    await sdk.client.fetch(`/store/vurdering/${encodeURIComponent(lenke)}/av`, {
      method: "POST",
      body: {},
      headers: await sprakhode(),
      cache: "no-store",
    })
    return { ok: true }
  } catch (feil) {
    return { feil: await feilmelding(feil) }
  }
}

// Bondens innboks. Null når ingen er logget inn, eller kontoen ikke hører til en godkjent bonde.
export async function hentInnboks() {
  const auth = await getAuthHeaders()
  if (!("authorization" in auth)) {
    return null
  }
  try {
    const svar = await sdk.client.fetch<{ innboks: Innboks }>("/store/bonde/vurderinger", {
      headers: { ...auth, ...(await sprakhode()) },
      cache: "no-store",
    })
    return svar.innboks
  } catch (feil) {
    if (feil instanceof FetchError && (feil.status === 401 || feil.status === 400)) {
      return null
    }
    throw feil
  }
}

const somBonde = async (sti: string, body: object) => {
  try {
    const svar = await sdk.client.fetch<{ innboks: Innboks }>(sti, {
      method: "POST",
      body,
      headers: { ...(await getAuthHeaders()), ...(await sprakhode()) },
      cache: "no-store",
    })
    return { innboks: svar.innboks }
  } catch (feil) {
    return { feil: await feilmelding(feil) }
  }
}

export async function svarPaVurdering(
  id: string,
  tekst: string,
  offentlig: boolean
): Promise<{ innboks: Innboks } | { feil: string }> {
  return somBonde(`/store/bonde/vurderinger/${encodeURIComponent(id)}/svar`, { tekst, offentlig })
}

export async function meldVurdering(
  id: string,
  grunn: Meldegrunn,
  tekst: string
): Promise<{ innboks: Innboks } | { feil: string }> {
  return somBonde(`/store/bonde/vurderinger/${encodeURIComponent(id)}/meld`, { grunn, tekst: tekst || undefined })
}

// Tilbakemeldingene er sett. Feiler det, står de som «Nye» til neste gang, og ingenting annet skjer.
export async function merkVurderingerLest() {
  try {
    await sdk.client.fetch("/store/bonde/vurderinger/lest", {
      method: "POST",
      body: {},
      headers: await getAuthHeaders(),
      cache: "no-store",
    })
  } catch (feil) {
    console.error("Fikk ikke merket vurderingene som lest:", feil)
  }
}

"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"
import type { Fordeling, Fordelingsinnsending, Fordelingsrapport, Medbondedropp } from "./fordeling-typer"

// MEDBØNDER OG FORDELINGSNØKKEL (/admin/dropp/<dropp>/fordeling). Reglene holdes av Medusa
// (apps/backend/src/workflows/dropp/fordeling.ts), og meldingene derfra er skrevet for bonden, så de vises som de er.

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/

const hent = async <T>(sti: string) =>
  sdk.client.fetch<T>(sti, { headers: await getAuthHeaders(), cache: "no-store" })

// Null når droppet ikke finnes for bonden (404), eller når hun ikke får se det (400).
async function hentEllerNull<T>(sti: string): Promise<T | null> {
  try {
    return await hent<T>(sti)
  } catch (feil) {
    if (feil instanceof FetchError && (feil.status === 404 || feil.status === 400)) {
      return null
    }
    throw feil
  }
}

// Fordelingen slik hovedbonden endrer den. Null for alle andre, også medbøndene.
export async function hentFordeling(dropp: string): Promise<Fordeling | null> {
  if (!HANDLE.test(dropp)) {
    return null
  }
  return (await hentEllerNull<{ fordeling: Fordeling }>(`/store/bonde/dropp/${dropp}/fordeling`))?.fordeling ?? null
}

// Rapporten for hovedbonden og medbøndene. Null for alle andre.
export async function hentFordelingsrapport(dropp: string): Promise<Fordelingsrapport | null> {
  if (!HANDLE.test(dropp)) {
    return null
  }
  return (await hentEllerNull<{ rapport: Fordelingsrapport }>(`/store/bonde/dropp/${dropp}/rapport`))?.rapport ?? null
}

// Droppene der bonden er medbonde. Oversikten vises uten dem om de ikke går å hente.
export async function hentMedbondeDropp(): Promise<Medbondedropp[]> {
  try {
    return (await hent<{ dropp: Medbondedropp[] }>("/store/bonde/medbonde")).dropp
  } catch (feil) {
    console.error("Droppene der bonden er medbonde, gikk ikke å hente:", feil)
    return []
  }
}

// Lagrer hele fordelingen. Svaret er fordelingen slik den ble lagret, og rapporten på siden regnes på nytt.
export async function lagreFordeling(
  dropp: string,
  inn: Fordelingsinnsending
): Promise<{ feil: string } | { ok: string; fordeling: Fordeling }> {
  const t = await getTranslations("fordeling.nokkel")
  if (!HANDLE.test(dropp)) {
    return { feil: t("gikkIkke") }
  }
  try {
    const svar = await sdk.client.fetch<{ fordeling: Fordeling }>(`/store/bonde/dropp/${dropp}/fordeling`, {
      method: "POST",
      body: inn,
      headers: await getAuthHeaders(),
      cache: "no-store",
    })
    revalidatePath(`/admin/dropp/${dropp}/fordeling`)
    return { ok: t("lagret"), fordeling: svar.fordeling }
  } catch (feil) {
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.message }
    }
    console.error("Lagringen av fordelingen gikk ikke:", feil)
    return { feil: t("gikkIkke") }
  }
}

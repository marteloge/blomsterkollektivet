"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"
import type { Skjemasvar } from "./konto"
import type { Droppordre, Kundeordre, Pakkeliste } from "./ordre-typer"

// BESTILLINGENE: bondens bestillinger i et dropp (/admin/dropp/<dropp>/ordre), og kundens egne på Min side
// (/konto/bestillinger). Reglene og loggen holdes av Medusa (apps/backend/src/workflows/ordre). Hver lesing av
// bondens bestillinger logges, fordi de har navn, adresse og telefon.

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const ID = /^[A-Za-z0-9_]+$/

const tekst = (skjema: FormData, felt: string) => {
  const verdi = skjema.get(felt)
  return typeof verdi === "string" ? verdi.trim() : ""
}

const hent = async <T>(sti: string) =>
  sdk.client.fetch<T>(sti, { headers: await getAuthHeaders(), cache: "no-store" })

const ikkeFunnet = (feil: unknown) => feil instanceof FetchError && (feil.status === 404 || feil.status === 400)

// Bestillingene i bondens eget dropp. Null når droppet ikke er hennes.
export async function hentDroppordre(dropp: string): Promise<Droppordre | null> {
  if (!HANDLE.test(dropp)) {
    return null
  }
  try {
    return await hent<Droppordre>(`/store/bonde/dropp/${dropp}/ordre`)
  } catch (feil) {
    if (ikkeFunnet(feil)) {
      return null
    }
    throw feil
  }
}

export async function hentPakkeliste(dropp: string): Promise<Pakkeliste | null> {
  if (!HANDLE.test(dropp)) {
    return null
  }
  try {
    return await hent<Pakkeliste>(`/store/bonde/dropp/${dropp}/pakkeliste`)
  } catch (feil) {
    if (ikkeFunnet(feil)) {
      return null
    }
    throw feil
  }
}

async function send(dropp: string, sti: string, body: object, ok: string): Promise<Skjemasvar> {
  const t = await getTranslations("ordre.handling")
  try {
    await sdk.client.fetch(sti, { method: "POST", body, headers: await getAuthHeaders(), cache: "no-store" })
  } catch (feil) {
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.message }
    }
    console.error(`Kallet til ${sti} gikk ikke:`, feil)
    return { feil: t("gikkIkke") }
  }
  revalidatePath(`/admin/dropp/${dropp}/ordre`)
  return { ok }
}

export async function markerPakket(skjema: FormData): Promise<Skjemasvar> {
  const [dropp, id] = [tekst(skjema, "dropp"), tekst(skjema, "ordre")]
  const t = await getTranslations("ordre.handling")
  if (!HANDLE.test(dropp) || !ID.test(id)) {
    return { feil: t("gikkIkke") }
  }
  return send(dropp, `/store/bonde/ordre/${id}/pakket`, {}, t("pakket", { nummer: tekst(skjema, "nummer") }))
}

export async function markerSendt(skjema: FormData): Promise<Skjemasvar> {
  const [dropp, id] = [tekst(skjema, "dropp"), tekst(skjema, "ordre")]
  const t = await getTranslations("ordre.handling")
  if (!HANDLE.test(dropp) || !ID.test(id)) {
    return { feil: t("gikkIkke") }
  }
  const sporingsnummer = tekst(skjema, "sporingsnummer") || null
  return send(dropp, `/store/bonde/ordre/${id}/sendt`, { sporingsnummer }, t("sendt", { nummer: tekst(skjema, "nummer") }))
}

export async function sendAllePakkede(dropp: string): Promise<Skjemasvar> {
  const t = await getTranslations("ordre.handling")
  if (!HANDLE.test(dropp)) {
    return { feil: t("gikkIkke") }
  }
  try {
    const svar = await sdk.client.fetch<{ sendt: number; feilet: number[] }>(`/store/bonde/dropp/${dropp}/sendt`, {
      method: "POST",
      body: {},
      headers: await getAuthHeaders(),
      cache: "no-store",
    })
    revalidatePath(`/admin/dropp/${dropp}/ordre`)
    return svar.feilet.length
      ? { feil: t("noenFeilet", { sendt: svar.sendt, numre: svar.feilet.join(", ") }) }
      : { ok: t("alleSendt", { antall: svar.sendt }) }
  } catch (feil) {
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.message }
    }
    console.error("Send alle pakkede gikk ikke:", feil)
    return { feil: t("gikkIkke") }
  }
}

// Kundens egne bestillinger, nyeste først. Null når hun ikke er logget inn.
export async function hentMineBestillinger(): Promise<Kundeordre[] | null> {
  const auth = await getAuthHeaders()
  if (!("authorization" in auth)) {
    return null
  }
  try {
    return (await hent<{ bestillinger: Kundeordre[] }>("/store/konto/bestillinger")).bestillinger
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 401) {
      return null
    }
    throw feil
  }
}

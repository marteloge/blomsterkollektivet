"use server"

import { sdk } from "@lib/config"
import { FetchError } from "@medusajs/js-sdk"
import { cookies } from "next/headers"
import { Brett } from "./typer"

// BRETTET er kundens handlekurv i ett dropp. Den ligger i Medusa, og nettleseren husker bare hvilken som er hennes,
// i en informasjonskapsel per dropp. Reglene (hele enheter, lager, rabatt) holdes av Medusa.

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const kake = (dropp: string) => `_bk_brett_${dropp}`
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
    return { feil: "Ugyldig forespørsel" }
  }
  const kaker = await cookies()
  const nytt = async () => {
    const { brett } = await sdk.client.fetch<{ brett: Brett }>(`/store/dropp/${dropp}/brett`, {
      method: "POST",
      cache: "no-store",
    })
    kaker.set(kake(dropp), brett.id, {
      maxAge: 60 * 60 * 24 * 60,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    })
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

// «Si fra til meg når et nytt dropp åpner.»
export async function meldPaVarsel(epost: string): Promise<{ ok: true } | { feil: string }> {
  try {
    await sdk.client.fetch("/store/varsel", { method: "POST", body: { epost }, cache: "no-store" })
    return { ok: true }
  } catch (feil) {
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: "Det ser ikke ut som en e-postadresse." }
    }
    throw feil
  }
}

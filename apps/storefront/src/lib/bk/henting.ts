"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"
import type { Henteliste, Hentestedvisning } from "./henting-typer"
import type { Skjemasvar } from "./konto"

// HENT SELV for bonden (/admin/dropp/<dropp>/henting): hentestedet hennes i droppet, og det som skal hentes hos henne.
// Hovedbonden og medbøndene. Reglene og tilgangen holdes av Medusa (apps/backend/src/workflows/dropp/hentested.ts,
// apps/backend/src/workflows/ordre/ordre.ts), og meldingene derfra er skrevet for bonden, så de vises som de er.

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const ID = /^[A-Za-z0-9_]+$/

const tekst = (skjema: FormData, felt: string) => {
  const verdi = skjema.get(felt)
  return typeof verdi === "string" ? verdi.trim() : ""
}

// Null når droppet ikke finnes for bonden (404), eller hun ikke har noe der (400).
async function hentEllerNull<T>(sti: string): Promise<T | null> {
  try {
    return await sdk.client.fetch<T>(sti, { headers: await getAuthHeaders(), cache: "no-store" })
  } catch (feil) {
    if (feil instanceof FetchError && (feil.status === 404 || feil.status === 400)) {
      return null
    }
    throw feil
  }
}

export async function hentHentested(dropp: string): Promise<Hentestedvisning | null> {
  if (!HANDLE.test(dropp)) {
    return null
  }
  return (await hentEllerNull<{ hentested: Hentestedvisning }>(`/store/bonde/dropp/${dropp}/hentested`))?.hentested ?? null
}

// Null når bonden ikke har noe hentested i droppet.
export async function hentHenteliste(dropp: string): Promise<Henteliste | null> {
  if (!HANDLE.test(dropp)) {
    return null
  }
  return (await hentEllerNull<{ henteliste: Henteliste }>(`/store/bonde/dropp/${dropp}/henteliste`))?.henteliste ?? null
}

async function send(sti: string, body: object, ok: string, sider: string[]): Promise<Skjemasvar> {
  const t = await getTranslations("henting.handling")
  try {
    await sdk.client.fetch(sti, { method: "POST", body, headers: await getAuthHeaders(), cache: "no-store" })
  } catch (feil) {
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.message }
    }
    console.error(`Kallet til ${sti} gikk ikke:`, feil)
    return { feil: t("gikkIkke") }
  }
  sider.forEach((side) => revalidatePath(side))
  return { ok }
}

// Slår «Kunder kan hente hos meg» på eller av, eller lagrer adressen og merknaden.
export async function lagreHentested(skjema: FormData): Promise<Skjemasvar> {
  const t = await getTranslations("henting.handling")
  const dropp = tekst(skjema, "dropp")
  if (!HANDLE.test(dropp)) {
    return { feil: t("gikkIkke") }
  }
  const aktiv = skjema.get("aktiv") === "on"
  return send(
    `/store/bonde/dropp/${dropp}/hentested`,
    {
      aktiv,
      adresse: tekst(skjema, "adresse") || null,
      postnummer: tekst(skjema, "postnummer") || null,
      poststed: tekst(skjema, "poststed") || null,
      merknad: tekst(skjema, "merknad") || null,
    },
    aktiv ? t("lagret") : t("slattAv"),
    [`/admin/dropp/${dropp}/henting`]
  )
}

// «Klar til henting»: Medusas «sendt» uten sporingsnummer. Kunden får e-posten om at det kan hentes.
export async function markerKlar(skjema: FormData): Promise<Skjemasvar> {
  const t = await getTranslations("henting.handling")
  const [dropp, id] = [tekst(skjema, "dropp"), tekst(skjema, "ordre")]
  if (!HANDLE.test(dropp) || !ID.test(id)) {
    return { feil: t("gikkIkke") }
  }
  return send(`/store/bonde/ordre/${id}/sendt`, { sporingsnummer: null }, t("klar", { nummer: tekst(skjema, "nummer") }), [
    `/admin/dropp/${dropp}/henting`,
    `/admin/dropp/${dropp}/ordre`,
  ])
}

// «Hentet». Kan ikke angres.
export async function markerHentet(skjema: FormData): Promise<Skjemasvar> {
  const t = await getTranslations("henting.handling")
  const [dropp, id] = [tekst(skjema, "dropp"), tekst(skjema, "ordre")]
  if (!HANDLE.test(dropp) || !ID.test(id)) {
    return { feil: t("gikkIkke") }
  }
  return send(`/store/bonde/ordre/${id}/hentet`, {}, t("hentet", { nummer: tekst(skjema, "nummer") }), [
    `/admin/dropp/${dropp}/henting`,
    `/admin/dropp/${dropp}/ordre`,
  ])
}

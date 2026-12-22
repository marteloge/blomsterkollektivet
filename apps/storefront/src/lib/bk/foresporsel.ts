"use server"

import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"
import { klientIpHode } from "./klient-ip"
import type { Kandidater, Oppdrag, Oppdragsvisning, Svar } from "./foresporsel-typer"

// FORESPØRSLENE: kallene til Medusa for /foresporsel og bondens oppdrag. Kjøres på butikkens tjener. Forespørslene
// bonden har fått, står i innboksen (@lib/bk/samtale).
// Språket sendes med, så navnene på blomstene og feilmeldingene kommer på språket kunden leser.

const sprakhode = async () => ({ "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] })

// Bøndene vurdert mot svarene, og slektene de dyrker. Uten svar: alle bøndene, og valgene til trinn 1.
export async function hentKandidater(svar?: Partial<Svar>): Promise<Kandidater> {
  const query: Record<string, string> = {}
  if (svar) {
    for (const [nokkel, verdi] of Object.entries(svar)) {
      if (["anledning", "sted", "levering", "avstand", "produkter", "farger", "blomster", "usproytet"].includes(nokkel)) {
        query[nokkel] = Array.isArray(verdi) ? verdi.join(",") : typeof verdi === "boolean" ? (verdi ? "1" : "") : String(verdi)
      }
    }
  }
  return sdk.client.fetch<Kandidater>("/store/foresporsel/kandidater", {
    query,
    headers: await sprakhode(),
    cache: "no-store",
  })
}

export type Kontakt = { navn: string; epost: string; telefon: string; nyhetsbrev: boolean; felle?: string }

// Sender forespørselen. Medusa teller per besøkende (5 i timen), så kundens adresse sendes med i x-bk-klient-ip.
export async function sendForesporsel(
  svar: Svar,
  bonder: string[],
  kontakt: Kontakt
): Promise<{ ok: true } | { feil: string }> {
  const t = await getTranslations("foresporsel.send")
  try {
    await sdk.client.fetch("/store/foresporsler", {
      method: "POST",
      body: {
        ...svar,
        dato: svar.fleksibel ? null : svar.dato || null,
        budsjett: svar.budsjett || null,
        tekst: svar.tekst || null,
        bonder,
        navn: kontakt.navn,
        epost: kontakt.epost,
        telefon: kontakt.telefon || null,
        nyhetsbrev: kontakt.nyhetsbrev,
        felle: kontakt.felle || undefined,
      },
      headers: { ...(await sprakhode()), ...(await klientIpHode()) },
      cache: "no-store",
    })
    return { ok: true }
  } catch (feil) {
    // Medusa forklarer hva som er galt (oversatt med x-medusa-locale), også når det er for mange.
    if (feil instanceof FetchError && feil.status && feil.status >= 400 && feil.status < 500) {
      return { feil: feil.message || t("feilInnhold") }
    }
    console.error("Forespørselen gikk ikke:", feil)
    return { feil: t("feilNa") }
  }
}

// Kall som den innloggede bonden. Feilen fra Medusa er skrevet for henne og vises som den er.
async function somBonde<T>(sti: string, body?: object): Promise<{ feil: string } | { svar: T }> {
  try {
    const svar = await sdk.client.fetch<T>(sti, {
      method: body ? "POST" : "GET",
      body,
      headers: { ...(await getAuthHeaders()), ...(await sprakhode()) },
      cache: "no-store",
    })
    return { svar }
  } catch (feil) {
    const t = await getTranslations("admin.handling")
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.status === 401 ? t("ikkeInnlogget") : feil.message }
    }
    console.error(`Kallet til ${sti} gikk ikke:`, feil)
    return { feil: t("gikkIkke") }
  }
}

export async function hentOppdrag() {
  const svar = await somBonde<{ oppdrag: Oppdragsvisning }>("/store/bonde/oppdrag")
  return "svar" in svar ? svar.svar.oppdrag : null
}

export async function lagreOppdrag(oppdrag: Oppdrag) {
  const svar = await somBonde<{ oppdrag: Oppdragsvisning }>("/store/bonde/oppdrag", oppdrag)
  return "svar" in svar ? { oppdrag: svar.svar.oppdrag } : svar
}

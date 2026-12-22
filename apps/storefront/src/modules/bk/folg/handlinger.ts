"use server"

import {
  endreInnstillinger,
  endreKontovarsler,
  Endring,
  EtterAvmelding,
  Avmeldingsgrunn,
  Avmelding,
  bekreftKobling,
  Kontobekreftelse,
  meldAv,
  sendKoblingPaNytt,
  folg,
  Folgemal,
  Folging,
  hentKontovarsler,
  Innstillinger,
  nyInnstillingslenke,
  velgEtterAvmelding,
} from "@lib/bk/folging"
import { FetchError } from "@medusajs/js-sdk"
import { getTranslations } from "next-intl/server"

// Det følg-knappen, innstillingene og avmeldingssiden kaller fra nettleseren. Svarene er enten det som ble lagret,
// eller { feil } med en tekst kunden kan lese.

export type Folgestatus = { innlogget: boolean; folger: boolean; folging_id: string | null }
type Feil = { feil: string }

async function feiltekst(feil: unknown): Promise<Feil> {
  const t = await getTranslations("folg.feil")
  if (feil instanceof FetchError && feil.status === 429) {
    return { feil: t("forMange") }
  }
  // Medusa forklarer hva som er feil med det som er sendt, på språket som ble sendt med.
  if (feil instanceof FetchError && feil.status && feil.status >= 400 && feil.status < 500 && feil.message) {
    return { feil: feil.message }
  }
  return { feil: t("na") }
}

// Følgingen i innstillingene som gjelder målet.
const finn = (innstillinger: Innstillinger, mal: Folgemal) => {
  switch (mal.type) {
    case "bonde":
      return innstillinger.bonder.find((b) => b.handle === mal.handle)
    case "slekt":
      return innstillinger.planter.find((p) => p.type === "slekt" && p.handle === mal.handle)
    case "sort":
      return innstillinger.planter.find(
        (p) => p.type === "sort" && p.handle === mal.handle && p.slekt_handle === mal.slekt
      )
    case "nyhetsbrev":
      return undefined
  }
}

const status = (innstillinger: Innstillinger | null | undefined, mal: Folgemal): Folgestatus => {
  if (!innstillinger) {
    return { innlogget: false, folger: false, folging_id: null }
  }
  const funnet = finn(innstillinger, mal)
  return { innlogget: true, folger: Boolean(funnet?.aktiv), folging_id: funnet?.folging_id ?? null }
}

// Om kunden er logget inn, og om hun følger målet. Sidene er de samme for alle, så knappen spør når den vises.
export async function hentFolgestatus(mal: Folgemal): Promise<Folgestatus> {
  return status(await hentKontovarsler(), mal)
}

// FØLG. Uten innlogging er svaret alltid det samme (en velkomst er sendt), og knappen forblir «Følg».
export async function folgMal(folging: Folging): Promise<{ status: Folgestatus } | Feil> {
  try {
    const svar = await folg(folging)
    return {
      status: svar.innstillinger
        ? status(svar.innstillinger, folging.mal)
        : { innlogget: false, folger: false, folging_id: null },
    }
  } catch (feil) {
    return feiltekst(feil)
  }
}

// INNSTILLINGENE. lenke er null under Min side, ellers lenken fra e-posten.
export async function endreVarsler(lenke: string | null, endring: Endring): Promise<{ innstillinger: Innstillinger } | Feil> {
  try {
    return { innstillinger: lenke ? await endreInnstillinger(lenke, endring) : await endreKontovarsler(endring) }
  } catch (feil) {
    return feiltekst(feil)
  }
}

export async function lagNyLenke(lenke: string): Promise<{ lenke: string } | Feil> {
  try {
    return { lenke: await nyInnstillingslenke(lenke) }
  } catch (feil) {
    return feiltekst(feil)
  }
}

// AVMELDINGEN: ett trykk etterpå, og hvorfor.
export async function velgEtter(
  nokkel: string,
  valg: { valg?: EtterAvmelding; sort_id?: string; grunn?: Avmeldingsgrunn; tekst?: string }
) {
  try {
    return { avmelding: await velgEtterAvmelding(nokkel, valg) }
  } catch (feil) {
    return feiltekst(feil)
  }
}

// «Meld av»-knappen på avmeldingssiden. Siden melder ikke av av seg selv (lenkeskannere åpner lenker i e-post).
export async function meldAvNa(nokkel: string, alt: boolean): Promise<{ avmelding: Avmelding } | Feil> {
  try {
    const avmelding = await meldAv(nokkel, alt)
    return avmelding ? { avmelding } : { feil: (await getTranslations("folg.av"))("finnesIkke") }
  } catch (feil) {
    return feiltekst(feil)
  }
}

// «Send på nytt» under Min side, når kontoen ikke har bevist adressen.
export async function sendKoblingIgjen(): Promise<{ bekreftelse: Kontobekreftelse } | Feil> {
  try {
    return { bekreftelse: await sendKoblingPaNytt() }
  } catch (feil) {
    return feiltekst(feil)
  }
}

// Knappen på siden fra lenken «Koble varslene til kontoen din».
export async function kobleKontoen(lenke: string): Promise<{ koblet: true } | Feil> {
  try {
    return (await bekreftKobling(lenke)) ?? { feil: (await getTranslations("folg.koble"))("ugyldig") }
  } catch (feil) {
    return feiltekst(feil)
  }
}

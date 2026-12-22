"use server"

import { FetchError } from "@medusajs/js-sdk"
import { getTranslations } from "next-intl/server"
import {
  endreGardsbilde,
  endreHendelse,
  fjernOnske,
  forkastSideutkast,
  Gardsbildeinnsending,
  Hendelsesinnsending,
  lagreSidedel,
  leggTilOnske,
  lagreSidedeler,
  lagreSideutkast as sendSideutkast,
  Lagringsdel,
  MinSide,
  opprettGardsbilde,
  opprettHendelse,
  slettGardsbilde as fjernGardsbilde,
  slettHendelse as fjernHendelse,
  sorterGardsbilder,
} from "./api"
import { Bondesideinnhold, Sidedeler } from "./bondeside-typer"
import type { Kommende } from "./kommende"

// SIDEN DIN: det bonden gjør i redigeringen på /admin/siden. Kallene til Medusa står i api.ts. Her blir de server
// actions, og en feil blir en melding til bonden i stedet for en feilside, så det hun har skrevet, blir stående.
// Hvert svar er hele siden slik den står etter endringen (MinSide). Reglene (rekkefølgen, fargene, hva som kan
// skjules) holdes av Medusa, og meldingene derfra er oversatt og skrevet for bonden.

export type Sidesvar = { feil: string } | { side: MinSide }

async function svar(kall: Promise<MinSide>): Promise<Sidesvar> {
  try {
    return { side: await kall }
  } catch (feil) {
    const t = await getTranslations("admin.handling")
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.status === 401 ? t("ikkeInnlogget") : feil.message }
    }
    console.error("Kallet til Medusa for siden gikk ikke:", feil)
    return { feil: t("gikkIkke") }
  }
}

export async function lagreDel<D extends Lagringsdel>(del: D, verdi: Bondesideinnhold[D]) {
  return svar(lagreSidedel(del, verdi))
}

export async function lagreDeler(deler: Sidedeler) {
  return svar(lagreSidedeler(deler))
}

// Utkastet er bare til forhåndsvisningen. Delene som ikke er med, vises som de er lagret.
export async function lagreSideutkast(utkast: Partial<Omit<Bondesideinnhold, "deler">>) {
  return svar(sendSideutkast(utkast))
}

export async function tomSideutkast() {
  return svar(forkastSideutkast())
}

export async function lagreHendelse(hendelse: string | null, data: Hendelsesinnsending) {
  return svar(hendelse ? endreHendelse(hendelse, data) : opprettHendelse(data))
}

export async function slettHendelse(hendelse: string) {
  return svar(fjernHendelse(hendelse))
}

export async function leggTilGardsbilde(data: Gardsbildeinnsending) {
  return svar(opprettGardsbilde(data))
}

export async function lagreGardsbilde(bilde: string, endring: Partial<Gardsbildeinnsending>) {
  return svar(endreGardsbilde(bilde, endring))
}

export async function slettGardsbilde(bilde: string) {
  return svar(fjernGardsbilde(bilde))
}

export async function ordneGardsbilder(ider: string[]) {
  return svar(sorterGardsbilder(ider))
}

export type Onskesvar = { feil: string } | { onsker: Kommende[] }

// «Jeg vil ha dette» på et kort som kommer, eller angre. Blomsterkollektivet teller ønskene i Medusa-admin.
export async function settOnske(funksjon: Kommende, vil: boolean): Promise<Onskesvar> {
  try {
    return await (vil ? leggTilOnske(funksjon) : fjernOnske(funksjon))
  } catch (feil) {
    const t = await getTranslations("admin.handling")
    if (feil instanceof FetchError && feil.status && feil.status < 500) {
      return { feil: feil.status === 401 ? t("ikkeInnlogget") : feil.message }
    }
    console.error("Kallet til Medusa for ønsket gikk ikke:", feil)
    return { feil: t("gikkIkke") }
  }
}

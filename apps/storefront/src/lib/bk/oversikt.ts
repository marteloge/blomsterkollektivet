"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import type { Fase } from "./typer"

// OVERSIKTEN i bondens admin (/admin): salget, det som venter på henne, droppene som er ute, hendelsene og
// henvendelsene. Medusa regner alt (apps/backend/src/api/store/bonde/oversikt). Svaret har ingen navn eller
// kontaktopplysninger om kundene.

export type Tall = { sum: number; ordre: number; plugger: number }

export type Bondeoversikt = {
  na: string
  valuta: string
  salg: {
    i_ar: Tall
    siste_30: Tall
    forrige_30: Tall
    // «2026-12», de siste 12 månedene, eldste først
    per_maned: { maned: string; sum: number; ordre: number }[]
  }
  gjor_na: {
    a_pakke: number
    a_sende: number
    per_dropp: { handle: string; navn: string; a_pakke: number; a_sende: number }[]
    nye_foresporsler: number
    uleste_samtaler: number
    uleste_vurderinger: number
    soknader_a_rette: number
    // Utbetaling: butikken tar kort, og kontoen hennes hos Stripe kan ikke ta imot betaling ennå.
    koble_stripe: boolean
  }
  ute: {
    handle: string
    navn: string
    status: string
    frist_at: string | null
    // «Lukker for pakking». fase er null når droppet ikke tar imot bestillinger (apps/backend/src/lib/fase.ts).
    stenger_at: string | null
    fase: Fase | null
    sendes: string
    plugger_totalt: number
    plugger_solgt: number
    plugger_igjen: number
    ordre: number
    sum: number
    sorter: { navn: string; totalt: number; igjen: number }[]
  }[]
  kommende: {
    hendelse_id: string
    tittel: string
    type: string
    dato: string
    fra: string | null
    til: string | null
    pameldte: number | null
    plasser: number | null
    // Én rad per hendelse, med neste gang. «nei» når den ikke gjentas.
    gjentas: "nei" | "uke" | "maned"
  }[]
  // De fire siste samtalene i innboksen, uten kundens navn. type oversettes i navnerommet samtale.
  innboks: { id: string; type: string; emne: string; utdrag: string; sist_melding_at: string; ulest: number }[]
  vurderinger: {
    snitt: number | null
    antall: number
    siste: { id: string; stjerner: number; tekst: string; dato: string; lest: boolean; gjelder: string }[]
  }
  folgere: number
}

export async function hentBondeoversikt(): Promise<Bondeoversikt> {
  return sdk.client.fetch<Bondeoversikt>("/store/bonde/oversikt", { headers: await getAuthHeaders(), cache: "no-store" })
}

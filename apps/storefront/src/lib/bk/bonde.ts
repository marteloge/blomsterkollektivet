"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { sokSorter } from "./api"
import { Skjemasvar } from "./konto"
import {
  Droppendring,
  Droppendringsgrunnlag,
  Droppsoknad,
  MinBonde,
  Sortforslag,
  Sortinnsending,
  Sortretting,
  Sorttreff,
  Utkast,
} from "./typer"

// DET BONDEN GJØR: søker om dropp, setter opp utkastet, sender det til godkjenning, åpner og stenger droppene sine,
// og foreslår sorter til plantebiblioteket.
// Reglene holdes av Medusa, og meldingene derfra er skrevet for bonden, så de vises som de er.

const tekst = (skjema: FormData, felt: string) => {
  const verdi = skjema.get(felt)
  return typeof verdi === "string" ? verdi.trim() : ""
}
const avvist = (feil: unknown): feil is FetchError => feil instanceof FetchError && !!feil.status && feil.status < 500

const soknadssti = (id: string) => `/store/bonde/droppsoknader/${encodeURIComponent(id)}`

// Sender et kall som bonden. Gir en feilmelding til bonden, eller svaret.
async function send<T>(sti: string, body?: object): Promise<{ feil: string } | { svar: T }> {
  try {
    const svar = await sdk.client.fetch<T>(sti, {
      method: "POST",
      body: body ?? {},
      headers: await getAuthHeaders(),
      cache: "no-store",
    })
    return { svar }
  } catch (feil) {
    const t = await getTranslations("admin.handling")
    if (avvist(feil)) {
      return { feil: feil.status === 401 ? t("ikkeInnlogget") : feil.message }
    }
    // Medusa svarer ikke, eller svarer med en feil den ikke kan forklare. Kastes feilen videre, bytter Next hele
    // siden med en feilside, og det hun har fylt ut, blir borte. Hun får heller beskjed, og kan prøve igjen.
    console.error(`Kallet til ${sti} gikk ikke:`, feil)
    return { feil: t("gikkIkke") }
  }
}

export type Soknadsinnsending = {
  navn: string
  sendes: string
  prising: string
  sending: string
  pakking: string
  innhold: string
  sorter: { art: string; sort: string; antall: number }[]
}

// Søknaden slik Medusa tar imot den, eller det som mangler. Den samme for en ny søknad og en rettet.
async function somSoknad(
  inn: Soknadsinnsending
): Promise<{ feil: string } | { soknad: Omit<Soknadsinnsending, "innhold"> & { innhold?: string } }> {
  const soknad = {
    navn: inn.navn.trim(),
    sendes: inn.sendes.trim(),
    prising: inn.prising.trim(),
    sending: inn.sending.trim(),
    pakking: inn.pakking.trim(),
    innhold: inn.innhold.trim() || undefined,
    sorter: inn.sorter.map(({ art, sort, antall }) => ({ art, sort, antall })),
  }
  const t = await getTranslations("admin.handling")
  if (soknad.navn.length < 2 || !soknad.sendes) {
    return { feil: t("navnOgSendes") }
  }
  if (!soknad.prising || !soknad.sending || !soknad.pakking) {
    return { feil: t("prisSendingPakking") }
  }
  if (soknad.sorter.length === 0 && !soknad.innhold) {
    return { feil: t("minstEnSort") }
  }
  return { soknad }
}

export async function sokOmDropp(inn: Soknadsinnsending): Promise<Skjemasvar> {
  const klar = await somSoknad(inn)
  if ("feil" in klar) {
    return klar
  }
  const svar = await send<{ soknad: Droppsoknad }>("/store/bonde/droppsoknader", klar.soknad)
  if ("feil" in svar) {
    return svar
  }
  redirect(`/admin/dropp/${svar.svar.soknad.id}`)
}

// Fra knappene på /admin og i endringen av droppet: åpner et dropp som er annonsert, stenger et som er åpent,
// eller avslutter salget før fristen (pakkes). Det siste spør siden om først.
export async function settDroppstatus(skjema: FormData): Promise<Skjemasvar> {
  const status = tekst(skjema, "status")
  const handle = tekst(skjema, "handle")
  const t = await getTranslations("admin.handling")
  if (status !== "apent" && status !== "kommer" && status !== "pakkes") {
    return { feil: t("ukjentStatus") }
  }
  const svar = await send(`/store/bonde/dropp/${encodeURIComponent(handle)}/status`, { status })
  if ("feil" in svar) {
    return svar
  }
  revalidatePath("/admin")
  revalidatePath("/admin/dropp")
  revalidatePath(`/admin/dropp/${handle}`)
  return { ok: status === "apent" ? t("apnet") : status === "kommer" ? t("stengt") : t("avsluttet") }
}

export async function lagreUtkast(id: string, utkast: Utkast): Promise<Skjemasvar> {
  const svar = await send(soknadssti(id), { utkast })
  return "feil" in svar ? svar : { ok: (await getTranslations("admin.handling"))("utkastLagret") }
}

export async function sendTilGodkjenning(id: string): Promise<Skjemasvar> {
  const svar = await send(`${soknadssti(id)}/send`)
  if ("feil" in svar) {
    return svar
  }
  redirect(`/admin/dropp/${id}`)
}

export async function trekkTilbake(skjema: FormData): Promise<Skjemasvar> {
  const id = tekst(skjema, "id")
  const svar = await send(`${soknadssti(id)}/trekk`)
  if ("feil" in svar) {
    return svar
  }
  redirect(`/admin/dropp/${id}`)
}

// Bonden trekker søknaden mens den venter på svar, eller mens hun er bedt om å rette den. Siden spør først.
export async function trekkSoknad(id: string): Promise<Skjemasvar> {
  const svar = await send(`${soknadssti(id)}/trekk-soknad`)
  if ("feil" in svar) {
    return svar
  }
  revalidatePath("/admin")
  revalidatePath("/admin/dropp")
  redirect(`/admin/dropp/${id}`)
}

// Bonden har rettet søknaden etter beskjeden fra administrator, og sender den på nytt.
export async function rettSoknad(id: string, inn: Soknadsinnsending): Promise<Skjemasvar> {
  const klar = await somSoknad(inn)
  if ("feil" in klar) {
    return klar
  }
  const svar = await send(`${soknadssti(id)}/rett`, klar.soknad)
  if ("feil" in svar) {
    return svar
  }
  revalidatePath("/admin")
  revalidatePath("/admin/dropp")
  redirect(`/admin/dropp/${id}`)
}

// Endrer et dropp som er lagt ut. Bare det som er endret, sendes. Svaret er droppet slik det er nå, så skjemaet
// viser det som faktisk ble lagret, også hvor mange som er bestilt.
export async function endreDropp(
  handle: string,
  endring: Droppendring
): Promise<{ feil: string } | { ok: string; dropp: Droppendringsgrunnlag }> {
  const svar = await send<{ dropp: Droppendringsgrunnlag }>(`/store/bonde/dropp/${encodeURIComponent(handle)}`, endring)
  if ("feil" in svar) {
    return svar
  }
  revalidatePath("/admin")
  revalidatePath("/admin/dropp")
  return { ok: (await getTranslations("admin.handling"))("droppLagret"), dropp: svar.svar.dropp }
}

// Profilen slik skjemaet sender den. Tom tekst betyr «ikke oppgitt».
export type Profilinnsending = Pick<
  MinBonde,
  | "navn" | "sted" | "omtale" | "bilde" | "bilde_fokus" | "bilde_zoom" | "instagram" | "facebook" | "nettside"
  | "epost" | "telefon" | "firmanavn" | "orgnr" | "mva_registrert" | "adresse" | "postnummer" | "poststed"
>

// Medusa rydder i det hun har skrevet («@navn» blir «navn», «eksempel.no» blir «https://eksempel.no»). Svaret har
// de ryddede verdiene, så skjemaet kan vise det som faktisk ble lagret.
export async function lagreProfil(profil: Profilinnsending): Promise<{ feil: string } | { ok: string; bonde: MinBonde }> {
  const t = await getTranslations("admin.handling")
  if (!profil.navn.trim() || !profil.sted.trim()) {
    return { feil: t("navnOgSted") }
  }
  const svar = await send<{ bonde: MinBonde }>("/store/bonde/meg", profil)
  if ("feil" in svar) {
    return svar
  }
  revalidatePath("/admin")
  revalidatePath("/admin/dropp")
  return { ok: t("profilLagret"), bonde: svar.svar.bonde }
}

// En sort som mangler i plantebiblioteket. Medusa kontrollerer fakta og bilder, og svarer med en melding til bonden.
export async function foreslaSort(innsending: Sortinnsending): Promise<{ feil: string } | { forslag: Sortforslag }> {
  const svar = await send<{ forslag: Sortforslag }>("/store/bonde/sortforslag", innsending)
  return "feil" in svar ? svar : { forslag: svar.svar.forslag }
}

// Bonden trekker et forslag som venter på svar eller skal rettes. Det slettes. Siden spør først.
export async function trekkSortforslag(id: string): Promise<Skjemasvar> {
  const svar = await send(`/store/bonde/sortforslag/${encodeURIComponent(id)}/trekk`)
  if ("feil" in svar) {
    return svar
  }
  revalidatePath("/admin/sorter")
  return { ok: (await getTranslations("admin.handling"))("forslagTrukket") }
}

// Bonden har rettet forslaget etter beskjeden fra administrator, og sender det på nytt.
export async function rettSortforslag(
  id: string,
  retting: Sortretting
): Promise<{ feil: string } | { forslag: Sortforslag }> {
  const svar = await send<{ forslag: Sortforslag }>(`/store/bonde/sortforslag/${encodeURIComponent(id)}/rett`, retting)
  if ("feil" in svar) {
    return svar
  }
  revalidatePath("/admin/sorter")
  return { forslag: svar.svar.forslag }
}

// Søket i plantebiblioteket fra søknaden og oppsettet. Biblioteket er offentlig, men søket går hit så nettleseren slipper å kjenne Medusa.
// Et søk på en hel slekt gir mange treff, så hun får så mange Medusa gir i ett svar. antall er alle som traff.
// Gir null når søket ikke svarer, så skjemaet rundt står som det er.
export async function sokISorter(q: string): Promise<{ sorter: Sorttreff[]; antall: number } | null> {
  const ord = q.trim().slice(0, 100)
  if (!ord) {
    return { sorter: [], antall: 0 }
  }
  try {
    const svar = await sokSorter({ q: ord, limit: 100 })
    return { sorter: svar.sorter, antall: svar.count }
  } catch (feil) {
    console.error("Søket i plantebiblioteket gikk ikke:", feil)
    return null
  }
}

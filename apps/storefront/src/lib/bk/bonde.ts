"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { sokSorter } from "./api"
import { Skjemasvar } from "./konto"
import { Droppsoknad, Sorttreff, Utkast } from "./typer"

// DET BONDEN GJØR: søker om dropp, setter opp utkastet, sender det til godkjenning, åpner og stenger droppene sine.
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
    if (avvist(feil)) {
      return { feil: feil.status === 401 ? "Du er ikke logget inn lenger. Logg inn og prøv igjen." : feil.message }
    }
    throw feil
  }
}

export async function sokOmDropp(skjema: FormData): Promise<Skjemasvar> {
  const soknad = { navn: tekst(skjema, "navn"), innhold: tekst(skjema, "innhold"), sendes: tekst(skjema, "sendes") }
  if (soknad.navn.length < 2 || !soknad.innhold || !soknad.sendes) {
    return { feil: "Fyll ut navnet på droppet, hva det skal inneholde og når det sendes." }
  }
  const svar = await send<{ soknad: Droppsoknad }>("/store/bonde/droppsoknader", soknad)
  if ("feil" in svar) {
    return svar
  }
  redirect(`/bonde/dropp/${svar.svar.soknad.id}`)
}

// Fra knappene på /bonde: åpner et dropp som er annonsert, eller stenger et som er åpent.
export async function settDroppstatus(skjema: FormData): Promise<Skjemasvar> {
  const status = tekst(skjema, "status")
  if (status !== "apent" && status !== "kommer") {
    return { feil: "Ukjent status." }
  }
  const svar = await send(`/store/bonde/dropp/${encodeURIComponent(tekst(skjema, "handle"))}/status`, { status })
  if ("feil" in svar) {
    return svar
  }
  revalidatePath("/bonde")
  return { ok: status === "apent" ? "Droppet er åpent for bestilling." : "Droppet er stengt for bestilling." }
}

export async function lagreUtkast(id: string, utkast: Utkast): Promise<Skjemasvar> {
  const svar = await send(soknadssti(id), { utkast })
  return "feil" in svar ? svar : { ok: "Utkastet er lagret." }
}

export async function sendTilGodkjenning(id: string): Promise<Skjemasvar> {
  const svar = await send(`${soknadssti(id)}/send`)
  if ("feil" in svar) {
    return svar
  }
  redirect(`/bonde/dropp/${id}`)
}

export async function trekkTilbake(skjema: FormData): Promise<Skjemasvar> {
  const id = tekst(skjema, "id")
  const svar = await send(`${soknadssti(id)}/trekk`)
  if ("feil" in svar) {
    return svar
  }
  redirect(`/bonde/dropp/${id}`)
}

// Søket i plantebiblioteket fra oppsettet. Biblioteket er offentlig, men søket går hit så nettleseren slipper å kjenne Medusa.
export async function sokISorter(q: string): Promise<Sorttreff[]> {
  const ord = q.trim().slice(0, 100)
  if (!ord) {
    return []
  }
  return (await sokSorter({ q: ord, limit: 12 })).sorter
}

"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { sokSorter } from "./api"
import { Skjemasvar } from "./konto"
import { Droppsoknad, MinBonde, Sortforslag, Sortinnsending, Sorttreff, Utkast } from "./typer"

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
    if (avvist(feil)) {
      return { feil: feil.status === 401 ? "Du er ikke logget inn lenger. Logg inn og prøv igjen." : feil.message }
    }
    // Medusa svarer ikke, eller svarer med en feil den ikke kan forklare. Kastes feilen videre, bytter Next hele
    // siden med en feilside, og det hun har fylt ut, blir borte. Hun får heller beskjed, og kan prøve igjen.
    console.error(`Kallet til ${sti} gikk ikke:`, feil)
    return { feil: "Det gikk ikke akkurat nå. Det du har fylt ut, står her fortsatt. Prøv igjen om litt." }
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

export async function sokOmDropp(inn: Soknadsinnsending): Promise<Skjemasvar> {
  const soknad = {
    navn: inn.navn.trim(),
    sendes: inn.sendes.trim(),
    prising: inn.prising.trim(),
    sending: inn.sending.trim(),
    pakking: inn.pakking.trim(),
    innhold: inn.innhold.trim() || undefined,
    sorter: inn.sorter.map(({ art, sort, antall }) => ({ art, sort, antall })),
  }
  if (soknad.navn.length < 2 || !soknad.sendes) {
    return { feil: "Fyll ut navnet på droppet og når det sendes." }
  }
  if (!soknad.prising || !soknad.sending || !soknad.pakking) {
    return { feil: "Fortell om prisen, sendingen og pakkingen." }
  }
  if (soknad.sorter.length === 0 && !soknad.innhold) {
    return { feil: "Velg minst én sort, eller skriv hva droppet skal inneholde." }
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

// Profilen slik skjemaet sender den. Tom tekst betyr «ikke oppgitt».
export type Profilinnsending = Pick<
  MinBonde,
  | "navn" | "sted" | "omtale" | "bilde" | "bilde_fokus" | "bilde_zoom" | "instagram" | "facebook" | "nettside"
  | "epost" | "telefon" | "firmanavn" | "orgnr" | "adresse" | "postnummer" | "poststed"
>

// Medusa rydder i det hun har skrevet («@navn» blir «navn», «eksempel.no» blir «https://eksempel.no»). Svaret har
// de ryddede verdiene, så skjemaet kan vise det som faktisk ble lagret.
export async function lagreProfil(profil: Profilinnsending): Promise<{ feil: string } | { ok: string; bonde: MinBonde }> {
  if (!profil.navn.trim() || !profil.sted.trim()) {
    return { feil: "Skriv navnet ditt og hvor du holder til." }
  }
  const svar = await send<{ bonde: MinBonde }>("/store/bonde/meg", profil)
  if ("feil" in svar) {
    return svar
  }
  revalidatePath("/bonde")
  return { ok: "Profilen er lagret.", bonde: svar.svar.bonde }
}

// En sort som mangler i plantebiblioteket. Medusa kontrollerer fakta og bilder, og svarer med en melding til bonden.
export async function foreslaSort(innsending: Sortinnsending): Promise<{ feil: string } | { forslag: Sortforslag }> {
  const svar = await send<{ forslag: Sortforslag }>("/store/bonde/sortforslag", innsending)
  return "feil" in svar ? svar : { forslag: svar.svar.forslag }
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

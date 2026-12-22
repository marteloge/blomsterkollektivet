"use server"

import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import type { Innboksrad } from "./foresporsel-typer"
import { klientIpHode } from "./klient-ip"

// SAMTALENE mellom bonden og kunden (innboksen). Medusa holder reglene (apps/backend/src/modules/samtale). Tre veier inn:
//   «bonde»: den innloggede bonden (/admin/innboks)
//   «kunde»: den innloggede kunden, bare samtaler som ble lagt på kontoen hennes (/konto/meldinger)
//   «lenke»: den hemmelige nøkkelen fra e-posten (/samtale/<nokkel>), uten innlogging
// Skjemaene er server actions, så de virker uten JavaScript.

export type Melding = {
  id: string
  fra: "bonde" | "kunde" | "system"
  tekst: string | null
  system_nokkel: string | null
  system_verdier: Record<string, string | number> | null
  dato: string
}

export type Samtaletype = "ordre" | "foresporsel" | "pamelding" | "kontakt" | "vurdering"

export type Samtalerad = {
  id: string
  type: Samtaletype | string
  emne: string
  kunde_navn: string
  // Bare i kundens liste: bonden hun skriver med.
  bonde_navn?: string
  // Null bare for en samtale ingen har skrevet i ennå. Slike står ikke i listene.
  sist_melding_at: string | null
  ulest: number
  // For en systemlinje er utdrag tomt, og nøkkelen oversettes (samtale.system).
  siste: { fra: string; utdrag: string; system_nokkel?: string | null; system_verdier?: Record<string, string | number> | null } | null
  status: "apen" | "lukket"
  // Hvem som lukket samtalen. Bonden kan bare åpne igjen det hun lukket selv.
  lukket_av?: "bonde" | "kunde" | "admin" | null
  // Sant bare når den som ser, har meldt den inn.
  meldt: boolean
}

export type Kontekst =
  | {
      type: "ordre"
      id?: string
      nummer: number
      dato: string
      status: string
      dropp: { handle: string; navn: string }
      linjer: { navn: string; antall: number }[]
      sum: number
      sporingsnummer: string | null
      // Bare til bonden.
      adresse?: string
      telefon?: string | null
    }
  // Kunden får bare det hun selv skrev. Mottaker-id, status, kontaktopplysninger og «andre» er bare til bonden.
  | ({ type: "foresporsel" } & Pick<Innboksrad, ForesporselKunde> & Partial<Omit<Innboksrad, ForesporselKunde>>)
  | { type: "pamelding"; hendelse: { tittel: string; dato: string; fra: string | null; til: string | null }; plasser: number; status: string }
  | { type: "kontakt"; telefon: string | null }
  | { type: "vurdering"; stjerner: number; gjelder: string; tekst: string | null }

type ForesporselKunde =
  | "anledning"
  | "dato"
  | "fleksibel"
  | "sted"
  | "levering"
  | "produkter"
  | "farger"
  | "blomster"
  | "budsjett"
  | "tekst"
  | "usproytet"
  | "navn"

export type Samtale = Samtalerad & {
  bonde: { navn: string; handle: string; bilde: string | null }
  kontekst: Kontekst | null
  meldinger: Melding[]
}

// ulest er antall samtaler med uleste meldinger, antall er treffene totalt.
export type Liste = { samtaler: Samtalerad[]; ulest: number; antall?: number }

export type Hvem = "bonde" | "kunde" | "lenke"

// Svaret til skrivefeltet og «Meld inn». «sendt» bytter nøkkel på skjemaet, så feltet tømmes.
export type Samtalesvar = { feil: string } | { sendt: number } | null

const ID = /^[A-Za-z0-9_]+$/
// Nøkkelen er base64url, minst 32 byte.
const NOKKEL = /^[A-Za-z0-9_-]{20,200}$/
const TYPER = ["ordre", "foresporsel", "pamelding", "kontakt", "vurdering"]

const hoder = async () => ({
  ...(await getAuthHeaders()),
  "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak],
})

const verdi = (skjema: FormData, felt: string) => {
  const v = skjema.get(felt)
  return typeof v === "string" ? v.trim() : ""
}

// Adressen i Medusa for en samtale, sett fra den som spør. Null når id-en ikke kan være en id.
const grunnsti = (hvem: Hvem, id: string) => {
  if (hvem === "lenke") {
    return NOKKEL.test(id) ? `/store/samtaler/${id}` : null
  }
  if (!ID.test(id)) {
    return null
  }
  return hvem === "bonde" ? `/store/bonde/samtaler/${id}` : `/store/kunde/samtaler/${id}`
}

// Siden samtalen vises på.
const side = (hvem: Hvem, id: string) =>
  hvem === "bonde" ? `/admin/innboks/${id}` : hvem === "kunde" ? `/konto/meldinger/${id}` : `/samtale/${id}`

const hent = async <T>(sti: string, query?: Record<string, string>) =>
  sdk.client.fetch<T>(sti, { query, headers: await hoder(), cache: "no-store" })

const post = async <T>(sti: string, body: object = {}) =>
  sdk.client.fetch<T>(sti, {
    method: "POST",
    body,
    headers: { ...(await hoder()), ...(await klientIpHode()) },
    cache: "no-store",
  })

const ikkeFunnet = (feil: unknown) =>
  feil instanceof FetchError && (feil.status === 404 || feil.status === 400 || feil.status === 401 || feil.status === 403)

// Feilen vises for den som skrev: Medusas melding når det er noe hun kan rette, ellers en rolig tekst.
// Loggen får aldri adressen: for kunden fra e-posten er nøkkelen i den.
async function feiltekst(feil: unknown, hva: string) {
  const t = await getTranslations("samtale.feil")
  if (feil instanceof FetchError && feil.status && feil.status < 500) {
    if (feil.status === 401) return t("utlogget")
    if (feil.status === 429) return t("forMange")
    return feil.message || t("gikkIkke")
  }
  console.error(`Kallet om samtalen (${hva}) gikk ikke:`, feil)
  return t("gikkIkke")
}

// LESING

export async function hentBondeSamtaler(filter: { type?: string; ulest?: boolean; q?: string }): Promise<Liste | null> {
  const query: Record<string, string> = {}
  if (filter.type && TYPER.includes(filter.type)) query.type = filter.type
  if (filter.ulest) query.ulest = "1"
  if (filter.q) query.q = filter.q.slice(0, 100)
  try {
    return await hent<Liste>("/store/bonde/samtaler", query)
  } catch (feil) {
    if (ikkeFunnet(feil)) return null
    throw feil
  }
}

// Antall samtaler med nye meldinger for den innloggede kunden, til menyen på Min side. Uten innlogging eller når det
// ikke går, 0.
export async function hentKundeUlest(): Promise<number> {
  const auth = await getAuthHeaders()
  if (!("authorization" in auth)) return 0
  try {
    return (await hent<Liste>("/store/kunde/samtaler")).ulest
  } catch {
    return 0
  }
}

// Tallet i menyen. Går det ikke, vises menyen uten tall.
export async function hentBondeUlest(): Promise<number> {
  try {
    return (await hent<Liste>("/store/bonde/samtaler", { ulest: "1" })).ulest
  } catch {
    return 0
  }
}

export async function hentKundeSamtaler(): Promise<Liste | null> {
  try {
    return await hent<Liste>("/store/kunde/samtaler")
  } catch (feil) {
    if (ikkeFunnet(feil)) return null
    throw feil
  }
}

// Én samtale. Å lese den merker den som lest for den som leser. Null når den ikke finnes for henne.
export async function hentSamtale(hvem: Hvem, id: string): Promise<Samtale | null> {
  const sti = grunnsti(hvem, id)
  if (!sti) return null
  try {
    return await hent<Samtale>(sti)
  } catch (feil) {
    if (ikkeFunnet(feil)) return null
    throw feil
  }
}

// SKJEMAENE. «hvem» og «id» står i skjulte felt. Medusa sjekker at samtalen er hennes, så feltene gir ingen tilgang.

const hvemI = (skjema: FormData): Hvem | null => {
  const h = verdi(skjema, "hvem")
  return h === "bonde" || h === "kunde" || h === "lenke" ? h : null
}

export async function sendMelding(_forrige: Samtalesvar, skjema: FormData): Promise<Samtalesvar> {
  const t = await getTranslations("samtale.feil")
  const hvem = hvemI(skjema)
  const id = verdi(skjema, "id")
  const sti = hvem && grunnsti(hvem, id)
  if (!hvem || !sti) return { feil: t("gikkIkke") }
  const tekst = verdi(skjema, "tekst")
  if (!tekst) return { feil: t("tom") }
  if (tekst.length > 4000) return { feil: t("forLang") }
  try {
    await post(`${sti}/meldinger`, { tekst })
  } catch (feil) {
    return { feil: await feiltekst(feil, `${hvem}, melding`) }
  }
  revalidatePath(side(hvem, id))
  return { sendt: Date.now() }
}

export async function meldInn(_forrige: Samtalesvar, skjema: FormData): Promise<Samtalesvar> {
  const t = await getTranslations("samtale.feil")
  const hvem = hvemI(skjema)
  const id = verdi(skjema, "id")
  // Den innloggede kunden melder inn gjennom lenken, som er samme samtale.
  const sti = hvem && grunnsti(hvem, id)
  const grunn = verdi(skjema, "grunn").slice(0, 1000)
  if (!hvem || !sti) return { feil: t("gikkIkke") }
  if (!grunn) return { feil: t("grunn") }
  try {
    await post(`${sti}/meld`, { grunn })
  } catch (feil) {
    return { feil: await feiltekst(feil, `${hvem}, meld inn`) }
  }
  revalidatePath(side(hvem, id))
  return { sendt: Date.now() }
}

// Bonden lukker eller åpner samtalen igjen. Har Blomsterkollektivet eller kunden lukket den, sier Medusa nei, og
// teksten derfra vises.
export async function settStatus(_forrige: Samtalesvar, skjema: FormData): Promise<Samtalesvar> {
  const id = verdi(skjema, "id")
  const handling = verdi(skjema, "handling") === "apne" ? "apne" : "lukk"
  if (!ID.test(id)) return { feil: (await getTranslations("samtale.feil"))("gikkIkke") }
  try {
    await post(`/store/bonde/samtaler/${id}/${handling}`)
  } catch (feil) {
    return { feil: await feiltekst(feil, `bonde, ${handling}`) }
  }
  revalidatePath(`/admin/innboks/${id}`)
  redirect(`/admin/innboks/${id}`)
}

// Godta eller avslå forespørselen i konteksten. Svaret er samtalen hun står i.
export async function svarForesporsel(skjema: FormData) {
  const mottaker = verdi(skjema, "mottaker")
  const handling = verdi(skjema, "handling") === "avsla" ? "avsla" : "godta"
  if (!ID.test(mottaker)) return
  const { id } = await post<{ id: string }>(`/store/bonde/foresporsler/${mottaker}/${handling}`)
  revalidatePath(`/admin/innboks/${id}`)
  redirect(`/admin/innboks/${id}`)
}

// STARTE EN SAMTALE. Finner samtalen om den finnes, ellers lages den. Medusa sjekker at ordren eller påmeldingen er hennes.

// «Skriv til kunden» på pakkelisten.
export async function skrivTilKunden(skjema: FormData) {
  const ordre = verdi(skjema, "ordre")
  if (!ID.test(ordre)) return
  const { id } = await post<{ id: string }>(`/store/bonde/ordre/${ordre}/samtale`)
  redirect(`/admin/innboks/${id}`)
}

// «Skriv til <bonde>» på bestillingen. Med kvitteringsnøkkelen åpnes lenken, innlogget eier får Meldinger på Min side.
export async function skrivOmBestilling(skjema: FormData) {
  const ordre = verdi(skjema, "ordre")
  const nokkel = verdi(skjema, "nokkel")
  if (!ID.test(ordre)) return
  if (verdi(skjema, "konto") === "1") {
    const { id } = await post<{ id: string }>(`/store/kunde/ordre/${ordre}/samtale`)
    redirect(`/konto/meldinger/${id}`)
  }
  const svar = await post<{ nokkel: string }>(`/store/bestilling/${ordre}/samtale`, nokkel ? { nokkel } : {})
  redirect(`/samtale/${svar.nokkel}`)
}

// «Skriv til <bonde>» på påmeldingen.
export async function skrivOmPamelding(skjema: FormData) {
  const nokkel = verdi(skjema, "nokkel")
  if (!NOKKEL.test(nokkel)) return
  const svar = await post<{ nokkel: string }>(`/store/pamelding/${nokkel}/samtale`)
  redirect(`/samtale/${svar.nokkel}`)
}

import "server-only"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { HttpTypes } from "@medusajs/types"
import {
  Bonde,
  Bondeside,
  Dropp,
  Droppkort,
  Droppsoknad,
  MinBonde,
  Slekt,
  Slektkort,
  Sokesvar,
  Sortforslag,
  SortISlekt,
  Sortoppslag,
  Valgbarart,
} from "./typer"

// Leser fra Blomsterkollektivets egne ruter i Medusa. Bare på serveren.
// Ingenting mellomlagres: lager og frister skal være ferske.

const hent = <T>(sti: string, query?: Record<string, string | number | undefined>) =>
  sdk.client.fetch<T>(sti, { query, cache: "no-store" })

// Gir null når Medusa svarer at det ikke finnes. Andre feil kastes videre.
const hentEllerNull = async <T>(sti: string) => {
  try {
    return await hent<T>(sti)
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

export const hentDroppliste = async () => (await hent<{ dropp: Droppkort[] }>("/store/dropp")).dropp

export const hentDropp = async (handle: string) =>
  (await hentEllerNull<{ dropp: Dropp }>(`/store/dropp/${encodeURIComponent(handle)}`))?.dropp ?? null

// Bondens side i butikken. Null når bonden ikke finnes eller ikke er godkjent.
export const hentBondeside = async (handle: string) =>
  (await hentEllerNull<{ bonde: Bondeside }>(`/store/bonder/${encodeURIComponent(handle)}`))?.bonde ?? null

export type Bondekort = Pick<
  Bonde,
  "handle" | "merke" | "navn" | "sted" | "omtale" | "bilde" | "bilde_fokus" | "bilde_zoom"
>

// De godkjente bøndene, sortert på merket. «Om oss» skal vises selv om listen ikke kan hentes, så da er den tom.
export const hentBonder = async () => {
  try {
    return (await hent<{ bonder: Bondekort[] }>("/store/bonder")).bonder
  } catch {
    return []
  }
}

// Det som gjelder den innloggede kunden. Gir null når ingen er logget inn, eller når innloggingen er gått ut.
const hentSomKunde = async <T>(sti: string) => {
  const auth = await getAuthHeaders()
  if (!("authorization" in auth)) {
    return null
  }
  try {
    return await sdk.client.fetch<T>(sti, { headers: auth, cache: "no-store" })
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 401) {
      return null
    }
    throw feil
  }
}

// Er kontoen slettet mens innloggingen ennå gjelder, svarer Medusa at kunden ikke finnes. Da er hun ikke logget inn.
export const hentKunde = async () => {
  try {
    return (await hentSomKunde<{ customer: HttpTypes.StoreCustomer }>("/store/customers/me"))?.customer ?? null
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

// Bonden kontoen hører til, med droppene hennes. Null hvis kontoen ikke hører til noen bonde.
export const hentMinBonde = async () => (await hentSomKunde<{ bonde: MinBonde | null }>("/store/bonde/meg"))?.bonde ?? null

// Bondens søknader om dropp, nyeste først. Null når ingen er logget inn.
export const hentSoknader = async () =>
  (await hentSomKunde<{ soknader: Droppsoknad[] }>("/store/bonde/droppsoknader"))?.soknader ?? null

// Én søknad. Null når den ikke finnes eller ikke er bondens (Medusa svarer 404), eller når ingen er logget inn.
export const hentSoknad = async (id: string) => {
  try {
    return (
      (await hentSomKunde<{ soknad: Droppsoknad }>(`/store/bonde/droppsoknader/${encodeURIComponent(id)}`))?.soknad ??
      null
    )
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

// Sortene bonden har foreslått til plantebiblioteket, nyeste først, og artene hun kan legge en ny sort i.
// Null når ingen er logget inn.
export const hentSortforslag = () =>
  hentSomKunde<{ forslag: Sortforslag[]; arter: Valgbarart[] }>("/store/bonde/sortforslag")

// Forhåndsvisningen av et utkast, med nøkkelen fra søknaden. Krever ingen innlogging.
export const hentForhandsvisning = async (id: string, nokkel: string) =>
  (
    await hentEllerNull<{ dropp: Dropp }>(
      `/store/forhandsvisning/${encodeURIComponent(id)}?nokkel=${encodeURIComponent(nokkel)}`
    )
  )?.dropp ?? null

// Innlogging med Google vises bare når Medusa er satt opp med nøkler fra Google.
export const harGoogle = async () =>
  (await sdk.auth.listProviders("customer")).providers.some((mate) => mate.id === "google")

export type Sok = {
  q?: string
  farge?: string
  levetid?: string
  bruk?: string
  serie?: string
  art?: string
  limit?: number
  offset?: number
}

export const sokSorter = (sok: Sok) => hent<Sokesvar>("/store/plantebibliotek/sorter", sok)

// Slektene i plantebiblioteket, med sortene sine. Bare slekter med minst én godkjent sort.
export const hentSlekter = async () => (await hent<{ slekter: Slektkort[] }>("/store/plantebibliotek/slekter")).slekter

export const hentSlekt = async (slekt: string) =>
  (await hentEllerNull<{ slekt: Slekt }>(`/store/plantebibliotek/slekter/${encodeURIComponent(slekt)}`))?.slekt ?? null

// Sortens side i butikken slår opp med slekt og sort. Null når sorten ikke finnes under den slekten.
export const hentSortISlekt = async (slekt: string, sort: string) =>
  (
    await hentEllerNull<{ sort: SortISlekt }>(
      `/store/plantebibliotek/slekter/${encodeURIComponent(slekt)}/${encodeURIComponent(sort)}`
    )
  )?.sort ?? null

// Bondens sider slår opp med art og sort, slik søknadene og utkastene peker på sortene.
export const hentSort = async (art: string, sort: string) =>
  (
    await hentEllerNull<{ sort: Sortoppslag }>(
      `/store/plantebibliotek/arter/${encodeURIComponent(art)}/${encodeURIComponent(sort)}`
    )
  )?.sort ?? null

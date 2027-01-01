import "server-only"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale } from "next-intl/server"
import { HttpTypes } from "@medusajs/types"
import {
  Bibliotekoversikt,
  Bonde,
  Bondeside,
  Dropp,
  Droppendringsgrunnlag,
  Droppkort,
  Droppsoknad,
  MinBonde,
  Slekt,
  Slektkort,
  Sokesvar,
  Sortforslag,
  Visningsnavn,
  SortISlekt,
  Sortoppslag,
  Valgbarart,
} from "./typer"
import { Bondesideinnhold, Gardsbilde, Hendelse, Sidedeler } from "./bondeside-typer"
import type { Sideniva } from "./niva"
// Vurderinger (bolk 5)
import type { Omtaler } from "./vurdering"
// Kartet over bøndene (/bonde)
import type { Kartbonde } from "./kart-typer"
import type { Kommende } from "./kommende"

// Leser fra Blomsterkollektivets egne ruter i Medusa. Bare på serveren.
// Ingenting mellomlagres (lager og frister skal være ferske), unntatt plantebiblioteket (ETT_MINUTT).
// Språket sendes med hvert kall, så Medusa gir oversettelsene (plantebiblioteket) der de finnes.

const sprakhode = async () => ({ "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] })

// Plantebiblioteket er likt for alle og endres bare når noe godkjennes, så svarene mellomlagres i ett minutt.
// «Kan bestilles nå» og droppene som selger en sort kan altså henge etter så lenge når et dropp åpner eller stenger.
// Uten dette spurte hver visning av /blomst og sidene under Medusa på nytt, og da en skraper hentet tusenvis av
// filtervarianter 2027-01-01, gikk Medusa og butikken ned. Next skiller lageret på adressen og hodene, og språket står
// i x-medusa-locale, så hvert språk har sitt eget svar. Bare svar med 200 lagres, så en ukjent slekt spør Medusa hver
// gang. Ingen innlogging sendes med (sdk-en har ingen token på tjeneren).
const ETT_MINUTT = { next: { revalidate: 60 } }

const hent = async <T>(
  sti: string,
  query?: Record<string, string | number | undefined>,
  mellomlagring: { cache: "no-store" } | typeof ETT_MINUTT = { cache: "no-store" }
) => sdk.client.fetch<T>(sti, { query, headers: await sprakhode(), ...mellomlagring })

// Gir null når Medusa svarer at det ikke finnes. Andre feil kastes videre.
const hentEllerNull = async <T>(sti: string, mellomlagring?: typeof ETT_MINUTT) => {
  try {
    return await hent<T>(sti, undefined, mellomlagring)
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

export const hentDroppliste = async () => (await hent<{ dropp: Droppkort[] }>("/store/dropp")).dropp

// kode: rabattkoden fra bondens lenke (?kode=). Hører den til droppet, står den i dropp.rabattkode.
export const hentDropp = async (handle: string, kode?: string) =>
  (
    await hentEllerNull<{ dropp: Dropp }>(
      `/store/dropp/${encodeURIComponent(handle)}${kode ? `?kode=${encodeURIComponent(kode.slice(0, 40))}` : ""}`
    )
  )?.dropp ?? null

// Bondens side i butikken. Null når bonden ikke finnes eller ikke er godkjent.
export const hentBondeside = async (handle: string) =>
  (await hentEllerNull<{ bonde: Bondeside }>(`/store/bonder/${encodeURIComponent(handle)}`))?.bonde ?? null

export type Bondekort = Pick<
  Bonde,
  "handle" | "merke" | "navn" | "sted" | "omtale" | "bilde" | "bilde_fokus" | "bilde_zoom"
>

// De godkjente bøndene, sortert på merket, med nålen på kartet (/bonde). «Om oss» skal vises selv om listen ikke
// kan hentes, så da er den tom.
export const hentBonder = async () => {
  try {
    return (await hent<{ bonder: Kartbonde[] }>("/store/bonder")).bonder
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
    return await sdk.client.fetch<T>(sti, { headers: { ...auth, ...(await sprakhode()) }, cache: "no-store" })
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

// Bondens eget dropp slik hun endrer det etter at det er lagt ut. Null når det ikke finnes eller ikke er hennes.
export const hentDroppForEndring = async (handle: string) => {
  try {
    return (
      (await hentSomKunde<{ dropp: Droppendringsgrunnlag }>(`/store/bonde/dropp/${encodeURIComponent(handle)}`))
        ?.dropp ?? null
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

// Alle godkjente sortene i plantebiblioteket i ett svar, med det oversikten og slektssiden filtrerer på i nettleseren.
// Svaret er rundt 650 kB, godt under grensen på 2 MB for det Next mellomlagrer.
export const hentOversikt = async () =>
  (await hent<Bibliotekoversikt>("/store/plantebibliotek/oversikt", undefined, ETT_MINUTT)).sorter

// Slektene i plantebiblioteket, med sortene sine. Bare slekter med minst én godkjent sort.
export const hentSlekter = async () =>
  (await hent<{ slekter: Slektkort[] }>("/store/plantebibliotek/slekter", undefined, ETT_MINUTT)).slekter

export const hentSlekt = async (slekt: string) =>
  (await hentEllerNull<{ slekt: Slekt }>(`/store/plantebibliotek/slekter/${encodeURIComponent(slekt)}`, ETT_MINUTT))
    ?.slekt ?? null

// Sortens side i butikken slår opp med slekt og sort. Null når sorten ikke finnes under den slekten.
export const hentSortISlekt = async (slekt: string, sort: string) =>
  (
    await hentEllerNull<{ sort: SortISlekt }>(
      `/store/plantebibliotek/slekter/${encodeURIComponent(slekt)}/${encodeURIComponent(sort)}`,
      ETT_MINUTT
    )
  )?.sort ?? null

// Bondens admin slår opp med art og sort, slik søknadene og utkastene peker på sortene.
export const hentSort = async (art: string, sort: string) =>
  (
    await hentEllerNull<{ sort: Sortoppslag }>(
      `/store/plantebibliotek/arter/${encodeURIComponent(art)}/${encodeURIComponent(sort)}`
    )
  )?.sort ?? null

// BONDENS SIDE (/bonde/<bonde> og /admin/siden). Formen på innholdet står i bondeside-typer.ts.

// Et kort for en sort på bondens side. i_dropp: sorten er i et av bondens dropp som er åpent nå.
export type Blomsterkort = {
  id: string
  handle: string
  navn: string
  slekt: { handle: string; navn: string }
  art: Visningsnavn
  portrett: string | null
  i_dropp: boolean
}

// GET /store/bonder/:handle. utkast: utkastet er brukt (bare for bonden selv, med ?utkast=1).
export type BondesideOffentlig = Bondeside & {
  // Landet bonden holder til i (NO, SE eller DK).
  land: string
  side: Bondesideinnhold
  utkast: boolean
  // Pro: widgetene (/innebygd) viser ikke «Gjennom Blomsterkollektivet».
  uten_merke: boolean
  hendelser: Hendelse[]
  gardsbilder: Gardsbilde[]
  blomstene: Blomsterkort[]
  // Vurderinger (bolk 5): omtalene, snittet og fordelingen («Hva kundene sier»).
  omtaler: Omtaler
}

// GET /store/bonde/side, og svaret fra alle kallene som endrer siden.
export type MinSide = {
  side: Bondesideinnhold
  // Hele siden slik forhåndsvisningen viser den, eller null når det ikke finnes noe utkast.
  utkast: Bondesideinnhold | null
  hendelser: Hendelse[]
  gardsbilder: Gardsbilde[]
  // Kortene for sortene i både den lagrede siden og utkastet.
  blomstene: Blomsterkort[]
  // Nivået hennes og hva det gir. Låsene i redigeringen følger tilgangene her.
  niva: Sideniva
  // Funksjonene som kommer, og som hun har sagt at hun vil ha («Mer du kan tilby»).
  onsker: Kommende[]
  bonde: Pick<
    MinBonde,
    "handle" | "merke" | "navn" | "sted" | "omtale" | "epost" | "telefon" | "instagram" | "facebook" | "nettside"
  > &
    Pick<MinBonde, "bilde" | "bilde_fokus" | "status"> & { land: string; sprak: string }
}

// Bondens side i butikken. Null når bonden ikke finnes eller ikke er godkjent. Med utkast sendes innloggingen med,
// så bonden ser utkastet sitt. For alle andre er svaret det samme som uten.
export const hentBondesideOffentlig = async (handle: string, utkast = false) => {
  const sti = `/store/bonder/${encodeURIComponent(handle)}`
  try {
    const svar = await sdk.client.fetch<{ bonde: BondesideOffentlig }>(sti, {
      query: utkast ? { utkast: 1 } : undefined,
      headers: { ...(utkast ? await getAuthHeaders() : {}), ...(await sprakhode()) },
      cache: "no-store",
    })
    return svar.bonde
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

// Alt redigeringen av siden trenger. Null når ingen er logget inn, eller kontoen ikke hører til en godkjent bonde.
export const hentMinSide = async () => {
  try {
    return await hentSomKunde<MinSide>("/store/bonde/side")
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 400) {
      return null
    }
    throw feil
  }
}

// Kall som bonden, med språket, så feilmeldingene fra Medusa kommer på språket hun leser på. Feilen kastes videre
// som FetchError: status og message (ferdig oversatt) er det som skal vises.
const sendSomBonde = async <T>(sti: string, method: "POST" | "DELETE", body?: object) =>
  sdk.client.fetch<T>(sti, {
    method,
    body: method === "POST" ? body ?? {} : undefined,
    headers: { ...(await getAuthHeaders()), ...(await sprakhode()) },
    cache: "no-store",
  })

// Delene som lagres hver for seg. Rekkefølgen og hva som er skjult, har sitt eget kall (lagreSidedeler).
export type Lagringsdel = Exclude<keyof Bondesideinnhold, "deler">
type Delverdi = { [D in Lagringsdel]: Bondesideinnhold[D] }

export const lagreSidedel = <D extends Lagringsdel>(del: D, verdi: Delverdi[D]) =>
  sendSomBonde<MinSide>(`/store/bonde/side/${del}`, "POST", { verdi })

export const lagreSidedeler = (deler: Sidedeler) => sendSomBonde<MinSide>("/store/bonde/side/deler", "POST", deler)

export const lagreSideutkast = (utkast: Partial<Bondesideinnhold>) =>
  sendSomBonde<MinSide>("/store/bonde/side/utkast", "POST", { utkast })

export const forkastSideutkast = () => sendSomBonde<MinSide>("/store/bonde/side/utkast", "DELETE")

// Type, tittel og dato må være med. Resten har standardverdier (gjentas «nei», sted «hagen», påmelding «ingen»).
export type Hendelsesinnsending = Pick<Hendelse, "type" | "tittel" | "dato"> & Partial<Omit<Hendelse, "id">>

export const opprettHendelse = (hendelse: Hendelsesinnsending) =>
  sendSomBonde<MinSide>("/store/bonde/hendelser", "POST", hendelse)

export const endreHendelse = (id: string, endring: Partial<Omit<Hendelse, "id">>) =>
  sendSomBonde<MinSide>(`/store/bonde/hendelser/${encodeURIComponent(id)}`, "POST", endring)

export const slettHendelse = (id: string) =>
  sendSomBonde<MinSide>(`/store/bonde/hendelser/${encodeURIComponent(id)}`, "DELETE")

export type Gardsbildeinnsending = Pick<Gardsbilde, "fil" | "album"> & Partial<Pick<Gardsbilde, "tekst" | "fokus">>

export const opprettGardsbilde = (bilde: Gardsbildeinnsending) =>
  sendSomBonde<MinSide>("/store/bonde/gardsbilder", "POST", bilde)

export const endreGardsbilde = (id: string, endring: Partial<Gardsbildeinnsending>) =>
  sendSomBonde<MinSide>(`/store/bonde/gardsbilder/${encodeURIComponent(id)}`, "POST", endring)

export const slettGardsbilde = (id: string) =>
  sendSomBonde<MinSide>(`/store/bonde/gardsbilder/${encodeURIComponent(id)}`, "DELETE")

export const sorterGardsbilder = (ider: string[]) =>
  sendSomBonde<MinSide>("/store/bonde/gardsbilder/rekkefolge", "POST", { ider })

// «Jeg vil ha dette» på en funksjon som kommer, og angre. Svaret er alle ønskene hennes slik Medusa har dem.
export const leggTilOnske = (funksjon: Kommende) =>
  sendSomBonde<{ onsker: Kommende[] }>("/store/bonde/onsker", "POST", { funksjon })

export const fjernOnske = (funksjon: Kommende) =>
  sendSomBonde<{ onsker: Kommende[] }>(`/store/bonde/onsker/${encodeURIComponent(funksjon)}`, "DELETE")

import "server-only"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale } from "next-intl/server"
import { klientIpHode } from "./klient-ip"

// FØLGE OG VARSLER: kallene til Medusa for følg-knappen, nyhetsbrevet, innstillingene (/konto/varsler og
// /varsler/<lenke>), avmeldingen (/varsler/av/<nokkel>) og tallene bonden ser i admin. Bare på serveren.
// Reglene står i docs/folg-og-varsler.md, og rutene i apps/backend/src/api/store/{folg,varsel,varsler,konto/varsler}.
// Feil kastes som FetchError. Meldingen fra Medusa er oversatt til språket som ble sendt med (x-medusa-locale), og
// status 429 betyr for mange påmeldinger fra samme sted.

export type Bondevalg = "dropp" | "frist" | "hendelser"

// Det man kan følge, med adressene i butikken: /bonde/<handle>, /blomst/<slekt>, /blomst/<slekt>/<sort>.
export type Folgemal =
  | { type: "bonde"; handle: string }
  | { type: "slekt"; handle: string }
  | { type: "sort"; slekt: string; handle: string }
  | { type: "nyhetsbrev" }

export type Folging = {
  mal: Folgemal
  // Uten innlogging må adressen være med. Innlogget brukes kontoens adresse.
  epost?: string
  // For en bonde. Uten valg er alle tre på, som i dialogen.
  valg?: Bondevalg[]
  // Boksen «Send meg også nyhetsbrevet». Et eget ja, tom som standard.
  nyhetsbrev?: boolean
  hvem?: "jobb" | "hobby"
  onske?: string
  // Siden hun fulgte fra, som «/bonde/blomster-i-byen». Lagres i samtykket.
  kilde?: string
  // Fella mot roboter: feltet et menneske ikke ser.
  felle?: string
}

export type Innstillinger = {
  epost: string
  stoppet: boolean
  pause_til: string | null
  sperret: boolean
  takt: "straks" | "uke"
  sprak: Sprak
  bonder: {
    folging_id: string
    handle: string | null
    merke: string
    navn: string | null
    sted: string | null
    bilde: string | null
    bilde_fokus: string | null
    bilde_zoom: number | null
    valg: Record<Bondevalg, boolean>
    // Avsluttet det siste døgnet: vises, så «Slutt å følge» kan angres.
    aktiv: boolean
  }[]
  planter: {
    folging_id: string
    type: "slekt" | "sort"
    handle: string | null
    slekt_handle: string | null
    navn: string
    bilde: string | null
    aktiv: boolean
  }[]
  nyhetsbrev: { pa: boolean; hvem: "jobb" | "hobby" | null; sjelden: boolean }
}

// Én endring om gangen, lagret med en gang.
export type Endring =
  | { handling: "stopp"; pa: boolean }
  | { handling: "pause"; dager: number }
  | { handling: "takt"; takt: "straks" | "uke" }
  | { handling: "sprak"; sprak: Sprak }
  | { handling: "valg"; folging_id: string; valg: Bondevalg[] }
  | { handling: "slutt"; folging_id: string }
  | { handling: "folg"; folging_id: string }
  | { handling: "nyhetsbrev"; pa: boolean; hvem?: "jobb" | "hobby"; sjelden?: boolean }
  | { handling: "apne" }

export type EtterAvmelding = "angre" | "bare_dropp" | "uten_frist" | "uke" | "pause" | "alt" | "bare_sort" | "sjelden"
export type Avmeldingsgrunn = "for_mange" | "ikke_interessant" | "aldri_bedt" | "annet"

export type Avmelding = {
  // Hva e-posten gjaldt. Velger teksten og valgene på siden (design/blaatrykk/varsler-av.html).
  type: "bonde" | "frist" | "plante" | "nyhetsbrev"
  navn: string
  bilde: { url: string; fokus: string | null; zoom: number | null; portrett: boolean } | null
  // «k•••@gmail.com».
  epost: string
  // Til /varsler/<lenke>: «Velg nøyaktig hva du får».
  lenke: string
  status: {
    folger: boolean
    valg: string[]
    takt: "straks" | "uke"
    stoppet: boolean
    pause_til: string | null
    sperret: boolean
  }
  // «Bare én sort: Banana Scoop».
  sort: { id: string; navn: string } | null
  // Valgene i rekkefølgen siden viser dem. «angre» og «alt» står alltid for seg.
  valg: EtterAvmelding[]
  // Det som skal stå øverst nå: «av» rett etter avmeldingen, ellers det hun valgte sist med lenken (som åpnes
  // flere ganger). «igjen» er følgingen tilbake, «alt» stopp all e-post, «aldri» sperret.
  // «klar»: lenken er ikke brukt, og siden viser «Meld av»-knappen. Å åpne siden melder aldri av.
  tilstand: "klar" | "av" | "igjen" | "alt" | "aldri" | Exclude<EtterAvmelding, "angre" | "alt">
}

// En konto som ikke har bevist adressen sin: lenken «Koble varslene til kontoen din» er sendt hit.
export type Kontobekreftelse = { epost: string; sendt_at: string | null }

export type Folgertall = {
  folgere: number
  // varslet er null før droppet har åpnet.
  dropp: { handle: string; navn: string; status: string; varslet: number | null }[]
}

const sprakhode = async () => ({ "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] })

const kall = async <T>(
  sti: string,
  valg: { method?: "GET" | "POST"; body?: Record<string, unknown>; innlogget?: boolean } = {}
) =>
  sdk.client.fetch<T>(sti, {
    method: valg.method ?? "GET",
    body: valg.body,
    headers: {
      ...(await sprakhode()),
      // Medusa teller påmeldinger per besøkende, så hennes adresse sendes med (klient-ip.ts).
      ...(valg.method === "POST" ? await klientIpHode() : {}),
      ...(valg.innlogget ? await getAuthHeaders() : {}),
    },
    cache: "no-store",
  })

// FØLG. Innlogget (kontoens adresse) gir innstillingene tilbake, så knappen kan vise «Følger» med menyen.
// Uten innlogging er svaret alltid { ok: true }, og en velkomst-e-post er sendt.
// anonym: innloggingen sendes ikke, så adressen som er skrevet inn, er den som følger (widgeten, også når bonden
// selv er logget inn og ser forhåndsvisningen).
export const folg = async (folging: Folging, { anonym = false }: { anonym?: boolean } = {}) =>
  kall<{ ok: true; innstillinger?: Innstillinger | null }>("/store/folg", {
    method: "POST",
    body: folging,
    innlogget: !anonym,
  })

// Nyhetsbrevet på forsiden går som før gjennom meldPaNyhetsbrev i brett.ts (/store/varsel).

// INNSTILLINGENE under Min side. Null når ingen er logget inn. En konto som ikke har bevist adressen (Google, eller
// lenken i e-posten), får ingen innstillinger, bare bekreftelse. sendKobling: send lenken hvis den ikke er sendt
// (bare siden /konto/varsler, ikke følg-knappen).
export async function hentKontostatus({ sendKobling = false }: { sendKobling?: boolean } = {}) {
  if (!("authorization" in (await getAuthHeaders()))) {
    return null
  }
  try {
    return await kall<{ innstillinger: Innstillinger | null; bekreftelse: Kontobekreftelse | null }>(
      `/store/konto/varsler${sendKobling ? "?send=1" : ""}`,
      { innlogget: true }
    )
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 401) {
      return null
    }
    throw feil
  }
}

// Innstillingene når kontoen har bevist adressen, ellers null (også når ingen er logget inn).
export const hentKontovarsler = async () => (await hentKontostatus())?.innstillinger ?? null

// «Send på nytt»: en ny lenke til adressen på kontoen. 429 etter tre i timen.
export const sendKoblingPaNytt = async () =>
  (await kall<{ bekreftelse: Kontobekreftelse }>("/store/konto/varsler/bekreftelse", { method: "POST", innlogget: true }))
    .bekreftelse

// Knappen på siden fra lenken i e-posten. Kobler kontoen til varslene. Null når lenken er ugyldig eller gått ut.
export async function bekreftKobling(lenke: string) {
  try {
    return await kall<{ koblet: true }>(`/store/varsler/koble/${encodeURIComponent(lenke)}`, { method: "POST" })
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

export const endreKontovarsler = async (endring: Endring) =>
  (await kall<{ innstillinger: Innstillinger }>("/store/konto/varsler", { method: "POST", body: endring, innlogget: true }))
    .innstillinger

// INNSTILLINGENE fra «Velg hva du får» i en e-post. Null når lenken er ugyldig eller byttet ut.
export async function hentInnstillinger(lenke: string) {
  try {
    return (await kall<{ innstillinger: Innstillinger }>(`/store/varsler/innstillinger/${encodeURIComponent(lenke)}`))
      .innstillinger
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

export const endreInnstillinger = async (lenke: string, endring: Endring) =>
  (
    await kall<{ innstillinger: Innstillinger }>(`/store/varsler/innstillinger/${encodeURIComponent(lenke)}`, {
      method: "POST",
      body: endring,
    })
  ).innstillinger

// Ny lenke: de gamle slutter å virke. Svaret er den nye, som siden går videre til.
export const nyInnstillingslenke = async (lenke: string) =>
  (
    await kall<{ lenke: string }>(`/store/varsler/innstillinger/${encodeURIComponent(lenke)}/ny-lenke`, {
      method: "POST",
    })
  ).lenke

// AVMELDINGEN. Leser bare: hva lenken gjelder, og hvordan det står («klar» før hun har trykket «Meld av»). Siden
// må aldri melde av når den åpnes, for lenkeskannere åpner lenker i e-post. Null når nøkkelen ikke finnes.
export async function hentAvmelding(nokkel: string) {
  try {
    return (await kall<{ avmelding: Avmelding }>(`/store/varsler/av/${encodeURIComponent(nokkel)}`)).avmelding
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

// «Meld av»-knappen. Melder av første gang for nøkkelen. Senere kall endrer ingenting og gir tilstanden slik den er.
// alt: en ukesamling, som stopper all e-post.
// Null når nøkkelen ikke finnes.
export async function meldAv(nokkel: string, alt = false) {
  try {
    return (
      await kall<{ avmelding: Avmelding }>(`/store/varsler/av/${encodeURIComponent(nokkel)}${alt ? "?alt=1" : ""}`, {
        method: "POST",
      })
    ).avmelding
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

// Ett trykk etterpå, og/eller hvorfor hun meldte seg av. sort_id trengs for «bare_sort» (Avmelding.sort.id).
export const velgEtterAvmelding = async (
  nokkel: string,
  valg: { valg?: EtterAvmelding; sort_id?: string; grunn?: Avmeldingsgrunn; tekst?: string }
) =>
  (
    await kall<{ avmelding: Avmelding }>(`/store/varsler/av/${encodeURIComponent(nokkel)}/valg`, {
      method: "POST",
      body: valg,
    })
  ).avmelding

// BONDEN i admin: antall følgere, og hvor mange som fikk beskjed da hvert dropp åpnet. Aldri adressene.
export const hentFolgertall = async () => kall<Folgertall>("/store/bonde/folgere", { innlogget: true })

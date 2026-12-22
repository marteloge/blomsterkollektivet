import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { Maltype } from "../modules/folging/models/felles"
import { lagGrense } from "./grense"
import { BETALT } from "./vurdering"
import { FOLGING_MODULE } from "../modules/folging"
import type FolgingService from "../modules/folging/service"

// FØLGE OG VARSLER: tid, lenker og oppslag som arbeidsflytene, jobbene og rutene i src/**/folging deler.
// Reglene står i docs/folg-og-varsler.md.

// TID. Grensene (stille timer, neste morgen, mandag) gjelder norsk tid, også om serveren går på UTC.
const SONE = "Europe/Oslo"
export const MORGEN = 8
export const KVELD = 21

const delerAv = new Intl.DateTimeFormat("en-GB", {
  timeZone: SONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  weekday: "short",
  hourCycle: "h23",
})

function osloDeler(tid: Date) {
  const del = Object.fromEntries(delerAv.formatToParts(tid).map((d) => [d.type, d.value]))
  return {
    dato: `${del.year}-${del.month}-${del.day}`,
    time: Number(del.hour),
    minutt: Number(del.minute),
    // 0 er mandag.
    ukedag: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(del.weekday),
  }
}

// Datoen i Norge, som «2027-03-13». Hendelsene lagres slik.
export const osloDato = (tid = new Date()) => osloDeler(tid).dato

// Et klokkeslett på en dato i norsk tid, som et tidspunkt. Forskjellen til UTC regnes ut for akkurat den datoen,
// så sommertid blir riktig.
export function osloTid(dato: string, time: number) {
  const [aar, maned, dag] = dato.split("-").map(Number)
  const somUtc = Date.UTC(aar, maned - 1, dag, time)
  const vist = osloDeler(new Date(somUtc))
  const [va, vm, vd] = vist.dato.split("-").map(Number)
  const forskjell = Date.UTC(va, vm - 1, vd, vist.time, vist.minutt) - somUtc
  return new Date(somUtc - forskjell)
}

const plussDager = (dato: string, dager: number) => {
  const [aar, maned, dag] = dato.split("-").map(Number)
  return new Date(Date.UTC(aar, maned - 1, dag + dager)).toISOString().slice(0, 10)
}

// Ingen e-post mellom 21 og 08 norsk tid. Velkomsten er unntatt.
export const iStilleTimer = (tid: Date) => {
  const { time } = osloDeler(tid)
  return time >= KVELD || time < MORGEN
}

// Midnatt i dag, norsk tid: grensen for «én e-post om dagen per bonde».
export const startPaDagen = (tid: Date) => osloTid(osloDeler(tid).dato, 0)

// Neste morgen kl. 08. Før kl. 08 er det i dag.
export function nesteMorgen(tid: Date) {
  const { dato, time } = osloDeler(tid)
  return osloTid(time < MORGEN ? dato : plussDager(dato, 1), MORGEN)
}

// Neste mandag kl. 08, etter dette tidspunktet.
export function nesteMandag(tid: Date) {
  const { dato, ukedag, time } = osloDeler(tid)
  const dager = ukedag === 0 && time < MORGEN ? 0 : 7 - ukedag
  return osloTid(plussDager(dato, dager), MORGEN)
}

// LENKENE. Avmeldingsnøkkelen er tilfeldig og lagret på mottakerraden. Lenken til innstillingene er abonnentens id
// og en signatur av id-en og hemmeligheten hennes, med serverens egen hemmelighet som nøkkel. Ny hemmelighet gjør
// de gamle lenkene ugyldige, uten at avmeldingslenkene slutter å virke.
export const nyNokkel = () => randomBytes(18).toString("base64url")
export const nyHemmelighet = () => randomBytes(32).toString("base64url")

function serverhemmelighet(container: MedusaContainer) {
  const { http } = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE).projectConfig
  // I drift krever Medusa cookieSecret. Lokalt faller Medusa selv tilbake til «supersecret». jwtSecret kan være en
  // nøkkel med passord, og da brukes nøkkelen.
  const jwt = typeof http.jwtSecret === "object" && http.jwtSecret && "key" in http.jwtSecret ? http.jwtSecret.key : http.jwtSecret
  return http.cookieSecret || jwt || "supersecret"
}

const signatur = (container: MedusaContainer, id: string, hemmelighet: string) =>
  createHmac("sha256", serverhemmelighet(container)).update(`${id}.${hemmelighet}`).digest("base64url").slice(0, 32)

export const innstillingslenke = (container: MedusaContainer, abonnent: { id: string; hemmelighet: string }) =>
  `${abonnent.id}.${signatur(container, abonnent.id, abonnent.hemmelighet)}`

export const idFraLenke = (lenke: string) => lenke.split(".")[0] ?? ""

export function lenkenStemmer(container: MedusaContainer, lenke: string, abonnent: { id: string; hemmelighet: string }) {
  const ventet = Buffer.from(innstillingslenke(container, abonnent))
  const fatt = Buffer.from(lenke)
  return ventet.length === fatt.length && timingSafeEqual(ventet, fatt)
}

// ADRESSENE e-postene peker til. Sidene ligger i butikken. Ett-trykks-avmeldingen fra e-postprogrammet går rett til
// Medusa (src/api/varsler/av), fordi /store krever en nøkkel som e-postprogrammet ikke har.
export const butikkadresse = (container: MedusaContainer) =>
  container.resolve(ContainerRegistrationKeys.CONFIG_MODULE).admin.storefrontUrl ?? "http://localhost:8000"

export function backendadresse(container: MedusaContainer) {
  const adresse = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE).admin.backendUrl
  return adresse && adresse !== "/" ? adresse : `http://localhost:${process.env.PORT || 9000}`
}

// «kari.nordmann@gmail.com» blir «k•••@gmail.com» på avmeldingssiden, som kan åpnes av hvem som helst med lenken.
export function maskert(epost: string) {
  const [navn, domene] = epost.split("@")
  return `${navn.slice(0, 1)}•••@${domene ?? ""}`
}

// MÅLENE: navnet og adressen til det hun følger. Leses samlet for mange mål, så en liste ikke blir ett oppslag per rad.
export type Malinfo = {
  mal_type: Maltype
  mal_id: string | null
  navn: string
  // Bonden: personen bak («Marte») og stedet. Sorten og slekten: blomsterhodet.
  personnavn: string | null
  sted: string | null
  bilde: string | null
  bilde_fokus: string | null
  bilde_zoom: number | null
  handle: string | null
  slekt_handle: string | null
  sti: string
}

type Bilderad = { url: string; rolle: string; status: string; rekkefolge: number } | null
const portrett = (bilder: Bilderad[] | null | undefined) =>
  (bilder ?? [])
    .filter((b): b is NonNullable<Bilderad> => b?.status === "godkjent" && b.rolle === "portrett")
    .sort((a, b) => a.rekkefolge - b.rekkefolge)[0]?.url ?? null

const nokkelFor = (mal_type: string, mal_id: string | null) => `${mal_type}:${mal_id ?? ""}`

export async function lesMal(
  container: MedusaContainer,
  mal: { mal_type: string; mal_id: string | null }[],
  locale?: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const ider = (type: string) => [...new Set(mal.filter((m) => m.mal_type === type && m.mal_id).map((m) => m.mal_id!))]
  const [bonder, slekter, sorter] = await Promise.all([
    ider("bonde").length
      ? query.graph({
          entity: "bonde",
          fields: ["id", "handle", "merke", "navn", "sted", "bilde", "bilde_fokus", "bilde_zoom"],
          // Bare godkjente bønder: en avvist bonde vises ikke i innstillingene og gir ingen e-post.
          filters: { id: ider("bonde"), status: "godkjent" },
        })
      : { data: [] },
    ider("slekt").length
      ? query.graph(
          {
            entity: "planteslekt",
            fields: [
              "id", "handle", "navn",
              "arter.status", "arter.sorter.status", "arter.sorter.bilder.url", "arter.sorter.bilder.rolle",
              "arter.sorter.bilder.status", "arter.sorter.bilder.rekkefolge",
            ],
            filters: { id: ider("slekt") },
          },
          { locale }
        )
      : { data: [] },
    ider("sort").length
      ? query.graph(
          {
            entity: "plantesort",
            fields: [
              "id", "handle", "fullt_navn", "art.slekt.id", "art.slekt.handle",
              "bilder.url", "bilder.rolle", "bilder.status", "bilder.rekkefolge",
            ],
            filters: { id: ider("sort") },
          },
          { locale }
        )
      : { data: [] },
  ])
  const funnet = new Map<string, Malinfo>()
  const tom = { personnavn: null, sted: null, bilde: null, bilde_fokus: null, bilde_zoom: null, slekt_handle: null }
  for (const b of bonder.data) {
    funnet.set(nokkelFor("bonde", b.id), {
      ...tom,
      mal_type: "bonde",
      mal_id: b.id,
      navn: b.merke,
      personnavn: b.navn,
      sted: b.sted,
      bilde: b.bilde,
      bilde_fokus: b.bilde_fokus,
      bilde_zoom: b.bilde_zoom,
      handle: b.handle,
      sti: `/bonde/${b.handle}`,
    })
  }
  for (const s of slekter.data) {
    const sorter = (s.arter ?? [])
      .filter((a) => a?.status === "godkjent")
      .flatMap((a) => (a?.sorter ?? []).filter((sort) => sort?.status === "godkjent"))
    funnet.set(nokkelFor("slekt", s.id), {
      ...tom,
      mal_type: "slekt",
      mal_id: s.id,
      navn: s.navn,
      bilde: sorter.map((sort) => portrett(sort?.bilder as Bilderad[])).find(Boolean) ?? null,
      handle: s.handle,
      slekt_handle: s.handle,
      sti: `/blomst/${s.handle}`,
    })
  }
  for (const s of sorter.data) {
    const slekt = s.art?.slekt?.handle ?? null
    funnet.set(nokkelFor("sort", s.id), {
      ...tom,
      mal_type: "sort",
      mal_id: s.id,
      navn: s.fullt_navn,
      bilde: portrett(s.bilder as Bilderad[]),
      handle: s.handle,
      slekt_handle: slekt,
      sti: slekt ? `/blomst/${slekt}/${s.handle}` : "/blomst",
    })
  }
  // Nyhetsbrevet har ikke noe mål å slå opp. Navnet settes på mottakerens språk der det vises.
  return (m: { mal_type: string; mal_id: string | null }): Malinfo | null =>
    m.mal_type === "nyhetsbrev"
      ? { ...tom, mal_type: "nyhetsbrev", mal_id: null, navn: "Blomsterkollektivet", handle: null, sti: "/" }
      : funnet.get(nokkelFor(m.mal_type, m.mal_id)) ?? null
}

// Påmeldinger uten innlogging (følg og nyhetsbrevet): høyst ti i timen fra samme sted (src/lib/grense.ts).
export const pameldingsgrense = lagGrense(10, 60 * 60 * 1000)

// Navnet på det en utsending handler om, for admin: droppet, hendelsen, eller det hun fulgte (velkomsten).
export async function lesKildenavn(
  container: MedusaContainer,
  utsendinger: { id: string; kilde_type: string; kilde_id: string }[]
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const ider = (type: string) => [...new Set(utsendinger.filter((u) => u.kilde_type === type).map((u) => u.kilde_id))]
  const tjeneste = container.resolve(FOLGING_MODULE) as FolgingService
  // Velkomstene har samtykket som kilde (eldre rader følgingen). Følgingen samtykket gjaldt, gir navnet.
  const samtykker = ider("samtykke").length
    ? await tjeneste.listSamtykkes({ id: ider("samtykke") }, { select: ["id", "folging_id"], take: null })
    : []
  const folgingIder = [...new Set([...ider("folging"), ...samtykker.flatMap((s) => (s.folging_id ? [s.folging_id] : []))])]
  const [dropp, hendelser, folginger] = await Promise.all([
    ider("dropp").length
      ? query.graph({ entity: "dropp", fields: ["id", "navn"], filters: { id: ider("dropp") } })
      : { data: [] },
    ider("hendelse").length
      ? query.graph({ entity: "hendelse", fields: ["id", "tittel"], filters: { id: ider("hendelse") } })
      : { data: [] },
    folgingIder.length ? tjeneste.listFolgings({ id: folgingIder }, { take: null }) : [],
  ])
  const mal = await lesMal(container, folginger)
  const navn = new Map<string, string>([
    ...dropp.data.map((d) => [d.id, d.navn] as [string, string]),
    ...hendelser.data.map((h) => [h.id, h.tittel] as [string, string]),
    ...folginger.map((f) => [f.id, f.mal_type === "nyhetsbrev" ? "Nyhetsbrevet" : mal(f)?.navn ?? "(tatt bort)"] as [string, string]),
  ])
  for (const s of samtykker) {
    navn.set(s.id, (s.folging_id && navn.get(s.folging_id)) || "(tatt bort)")
  }
  return (u: { kilde_id: string }) => navn.get(u.kilde_id) ?? "(tatt bort)"
}

// Siste dag en hendelse skjer: datoen, eller gjentas_til for en som gjentas. «2027-03-13», som osloDato.
export const sisteDato = (h: { dato: string; gjentas: string; gjentas_til: string | null }) =>
  h.gjentas !== "nei" && h.gjentas_til && h.gjentas_til > h.dato ? h.gjentas_til : h.dato

// Adressene som har en betalt ordre i droppet (src/links/dropp-ordre.ts). De får ikke «Tre dager igjen».
export async function betalteEposter(container: MedusaContainer, dropp_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "dropp",
    fields: ["orders.email", "orders.status", "orders.payment_collections.status"],
    filters: { id: dropp_id },
  })
  return new Set(
    (data[0]?.orders ?? []).flatMap((o) =>
      o?.email &&
      o.status !== "canceled" &&
      (o.payment_collections ?? []).some((pc) => !!pc && BETALT.includes(pc.status))
        ? [o.email.toLowerCase()]
        : []
    )
  )
}

// SPERRESJEKKEN for all e-post som ikke er kvitteringer (varslene, spørsmålene om vurdering): adressene som er
// sperret (kom ikke fram, søppel, «aldri bedt om dette»), har stoppet all e-post, eller har pause nå. Sperren står på
// abonnentraden, som finnes også for adresser uten følginger (Resend-webhooken lager den).
export async function sperredeAdresser(container: MedusaContainer, eposter: string[], na = new Date()) {
  const unike = [...new Set(eposter.map((e) => e.trim().toLowerCase()))]
  if (!unike.length) {
    return new Set<string>()
  }
  const abonnenter = await (container.resolve(FOLGING_MODULE) as FolgingService).listAbonnents(
    { epost: unike },
    { select: ["epost", "sperret_at", "stoppet_at", "pause_til"], take: null }
  )
  return new Set(
    abonnenter
      .filter((a) => a.sperret_at || a.stoppet_at || (a.pause_til && new Date(a.pause_til) > na))
      .map((a) => a.epost)
  )
}

// LENKEN «Koble varslene til kontoen din» (src/workflows/folging/kobling.ts): koblingens id og en signatur av id-en,
// adressen og når lenken ble sendt. En ny lenke (ny sendt_at) gjør de gamle ugyldige, og den virker i to døgn.
export const KOBLING_VARER = 48 * 60 * 60 * 1000

const koblingssignatur = (container: MedusaContainer, k: { id: string; epost: string; sendt_at: Date }) =>
  createHmac("sha256", serverhemmelighet(container))
    .update(`kobling.${k.id}.${k.epost}.${new Date(k.sendt_at).getTime()}`)
    .digest("base64url")
    .slice(0, 32)

export const koblingslenke = (container: MedusaContainer, k: { id: string; epost: string; sendt_at: Date }) =>
  `${k.id}.${koblingssignatur(container, k)}`

export function koblingStemmer(
  container: MedusaContainer,
  lenke: string,
  k: { id: string; epost: string; sendt_at: Date },
  na = Date.now()
) {
  const ventet = Buffer.from(koblingslenke(container, k))
  const fatt = Buffer.from(lenke)
  return (
    ventet.length === fatt.length && timingSafeEqual(ventet, fatt) && na - new Date(k.sendt_at).getTime() < KOBLING_VARER
  )
}

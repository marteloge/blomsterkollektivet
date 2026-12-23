import { createHmac, timingSafeEqual } from "node:crypto"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { RABATTKODE_HVEM } from "../modules/dropp/models/felles"
import { fase, type Frister } from "./fase"
import { backendadresse, sperredeAdresser } from "./folging"
import { lesBestilling, type Ordre } from "./kassevisning"
import { lesDroppordre } from "./ordre"
import { type Del, tekst } from "./tekster"

// E-POST TIL DEM SOM HAR BESTILT I ET DROPP, og hvem som får rabattkoden i sluttsalget (docs/epost.md, «Sluttsalget:
// rabattkoden på e-post»). Kunden sier ja med avkryssingen i kassen, eller med knappen på kvitteringen. Valget står
// på bestillingen (ordre.metadata.droppvarsel), med versjonen av teksten hun så (metadata.droppvarsel_versjon).

// VERSJONEN av teksten ved avkrysningen i kassen (kasse.json «levering.varsel») og på kvitteringen («varsel.av»),
// datoen teksten ble endret. Byttes når teksten endres. Fra DROPPVARSEL_MED_SLUTTSALG nevner teksten rabatt på det
// som er igjen etter fristen. Den som sa ja til en eldre tekst, har ikke sagt ja til rabattkoden på e-post.
export const DROPPVARSEL_VERSJON = "2026-12-23"
const DROPPVARSEL_MED_SLUTTSALG = "2026-12-23"

export const dekkerSluttsalg = (versjon: unknown) => typeof versjon === "string" && versjon >= DROPPVARSEL_MED_SLUTTSALG

// Valget «Nye dropp» for følgere dekker sluttsalget når samtykket hun ga, har teksten om det som er igjen
// (samtykke.valg.dropp i src/lib/tekster). Samtykket lagres med teksten hun så, på hennes språk, så teksten er versjonen.
const SLUTTSALGSTEKSTER = (["nb", "sv", "da", "en"] as const).map((s) => tekst(s, "samtykke.valg.dropp"))

// De som kan få e-post om at de kan legge til på bestillingen sin i droppet (src/workflows/ordre/kjopervarsel.ts):
// bestillingen er betalt og ikke pakket, droppet er åpent, og kunden har sagt ja. Én per e-postadresse.
export async function lesKjopereSomKanLeggeTil(container: MedusaContainer, dropp_id: string): Promise<Ordre[]> {
  const { data: droppene } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "dropp",
    fields: ["handle", "bonde.id"],
    filters: { id: dropp_id },
  })
  const dropp = droppene[0]
  if (!dropp?.bonde) {
    return []
  }
  const { ordre } = await lesDroppordre(container, dropp.bonde.id, dropp.handle)
  const sett = new Set<string>()
  const ut: Ordre[] = []
  for (const o of ordre.filter((o) => o.status === "betalt")) {
    const full = await lesBestilling(container, o.id)
    const epost = full?.epost?.trim().toLowerCase()
    if (full && epost && full.kan_legge_til && full.droppvarsel && !sett.has(epost)) {
      sett.add(epost)
      ut.push(full)
    }
  }
  return ut
}

// SLUTTSALGET: RABATTKODEN PÅ E-POST (src/workflows/dropp/send-rabattkode.ts). Reglene, i rekkefølge:
//   1. Bare i sluttsalget (etter fristen, før droppet lukker for pakking), bare mens koden ikke er stoppet, og bare når
//      bonden trykker. Hver gruppe får samme kode én gang.
//   2. Kjøperne: sa ja til e-post om droppet med teksten som nevner rabatt (dekkerSluttsalg), har en betalt bestilling
//      som ikke er pakket, og (hvem = kjopere) la den inn før koden ble laget. Ikke sperret, stoppet eller på pause.
//   3. Følgerne av bonden og medbøndene: bare når koden gjelder alle, med «Nye dropp» på og samtykket med den nye
//      teksten, ikke sperret, stoppet eller på pause, og ikke noen som har betalt for en bestilling i droppet. Den som
//      både har bestilt og følger, får kjøpernes e-post, eller ingen.

export const SENDEGRUPPER = ["kjopere", "folgere"] as const
export type Sendegruppe = (typeof SENDEGRUPPER)[number]

export type Kodeutsending = {
  kode: string
  hvem: (typeof RABATTKODE_HVEM)[number]
  stoppet_at: Date | string | null
  created_at: Date | string
  sendt_kjopere_at: Date | string | null
  sendt_folgere_at: Date | string | null
}

// Gruppene koden skal til. Bare kjøperne når den bare gjelder dem som har bestilt.
export const grupperFor = (kode: Pick<Kodeutsending, "hvem">): Sendegruppe[] =>
  kode.hvem === "alle" ? ["kjopere", "folgere"] : ["kjopere"]

export const sendtTil = (kode: Kodeutsending, gruppe: Sendegruppe) =>
  gruppe === "kjopere" ? kode.sendt_kjopere_at : kode.sendt_folgere_at

// Gruppene som ikke har fått koden ennå.
export const ikkeSendt = (kode: Kodeutsending) => grupperFor(kode).filter((g) => !sendtTil(kode, g))

// Hvorfor koden ikke kan sendes nå, skrevet for bonden. Null når den kan.
export function hvorforIkkeSende(kode: Kodeutsending | null, dropp: Frister, na = Date.now()): Del | null {
  if (!kode || kode.stoppet_at) {
    return { nokkel: "feil.rabattkode.ingenASende" }
  }
  if (fase(dropp, na) !== "sluttsalg") {
    return { nokkel: "feil.rabattkode.sendForSluttsalg" }
  }
  if (!ikkeSendt(kode).length) {
    return { nokkel: "feil.rabattkode.sendt", verdier: { kode: kode.kode } }
  }
  return null
}

export type Kjoperkandidat = {
  epost: string | null
  droppvarsel: boolean
  // metadata.droppvarsel_versjon på bestillingen
  versjon: unknown
  kan_legge_til: boolean
  lagt_inn: Date | string
}

export const kjoperFarKoden = (k: Kjoperkandidat, kode: Pick<Kodeutsending, "hvem" | "created_at">) =>
  !!k.epost?.trim() &&
  k.droppvarsel &&
  dekkerSluttsalg(k.versjon) &&
  k.kan_legge_til &&
  (kode.hvem === "alle" || new Date(k.lagt_inn).getTime() < new Date(kode.created_at).getTime())

export type Abonnentstopp = {
  sperret_at: Date | string | null
  stoppet_at: Date | string | null
  pause_til: Date | string | null
}

// Hvorfor en abonnent ikke får e-post nå, med de samme ordene som i src/workflows/folging/utsending.ts.
export const abonnentStopp = (a: Abonnentstopp, na = Date.now()) =>
  a.sperret_at
    ? "Adressen er sperret"
    : a.stoppet_at
      ? "Hun har stoppet all e-post"
      : a.pause_til && new Date(a.pause_til).getTime() > na
        ? "Hun har pause"
        : null

export type Folgingskandidat = {
  avsluttet_at: Date | string | null
  valg: string[]
  // Det siste samtykket på følgingen, med teksten hun så.
  samtykke: { ja: boolean; tekst: string } | null
}

export const folgingDekkerSluttsalg = (f: Folgingskandidat) =>
  !f.avsluttet_at &&
  f.valg.includes("dropp") &&
  !!f.samtykke?.ja &&
  SLUTTSALGSTEKSTER.some((t) => f.samtykke!.tekst.includes(t))

export type Folgerkandidat = Abonnentstopp & { epost: string; folginger: Folgingskandidat[] }

// HVEM SOM FÅR KODEN. kjopere er bestillingene i droppet, folgere abonnentene som følger bonden eller en medbonde.
// sperret: adressene som ikke skal ha e-post (sperredeAdresser). bestilt: adressene med en betalt bestilling i
// droppet (betalteEposter). Én e-post per adresse.
export function velgMottakere<K extends Kjoperkandidat, F extends Folgerkandidat>(inn: {
  kode: Pick<Kodeutsending, "hvem" | "created_at">
  kjopere: K[]
  folgere: F[]
  sperret: Set<string>
  bestilt: Set<string>
  na?: number
}): { kjopere: K[]; folgere: F[] } {
  const sett = new Set<string>()
  const kjopere = inn.kjopere.filter((k) => {
    const epost = (k.epost ?? "").trim().toLowerCase()
    if (!kjoperFarKoden(k, inn.kode) || inn.sperret.has(epost) || sett.has(epost)) {
      return false
    }
    sett.add(epost)
    return true
  })
  if (inn.kode.hvem !== "alle") {
    return { kjopere, folgere: [] }
  }
  const folgere = inn.folgere.filter((f) => {
    const epost = f.epost.trim().toLowerCase()
    if (
      abonnentStopp(f, inn.na) ||
      inn.bestilt.has(epost) ||
      sett.has(epost) ||
      !f.folginger.some(folgingDekkerSluttsalg)
    ) {
      return false
    }
    sett.add(epost)
    return true
  })
  return { kjopere, folgere }
}

// KJØPERNE I DROPPET, med det reglene trenger: bestillingen (tilleggene foldet inn) og versjonen av samtykket.
// Én per bestilling.
export type Sluttsalgskjoper = Ordre & { versjon: unknown }

export async function lesKjopereISluttsalg(container: MedusaContainer, dropp_id: string): Promise<Sluttsalgskjoper[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: droppene } = await query.graph({
    entity: "dropp",
    fields: ["handle", "bonde.id"],
    filters: { id: dropp_id },
  })
  const dropp = droppene[0]
  if (!dropp?.bonde) {
    return []
  }
  const { ordre } = await lesDroppordre(container, dropp.bonde.id, dropp.handle)
  const bestillinger = new Map<string, Ordre>()
  for (const o of ordre.filter((o) => o.status === "betalt")) {
    const full = await lesBestilling(container, o.id)
    if (full && !bestillinger.has(full.id)) {
      bestillinger.set(full.id, full)
    }
  }
  const { data: metadata } = bestillinger.size
    ? await query.graph({ entity: "order", fields: ["id", "metadata"], filters: { id: [...bestillinger.keys()] } })
    : { data: [] }
  const versjon = new Map(metadata.map((o) => [o.id, (o.metadata as Record<string, unknown> | null)?.droppvarsel_versjon]))
  return [...bestillinger.values()].map((b) => ({ ...b, versjon: versjon.get(b.id) ?? null }))
}

// Kjøperne som får koden nå: reglene over, og sperren for adresser som ikke skal ha e-post.
export async function kjopereSomFarKoden(
  container: MedusaContainer,
  dropp_id: string,
  kode: Pick<Kodeutsending, "hvem" | "created_at">
) {
  const kjopere = await lesKjopereISluttsalg(container, dropp_id)
  const sperret = await sperredeAdresser(
    container,
    kjopere.flatMap((k) => (k.epost ? [k.epost] : []))
  )
  return velgMottakere({ kode, kjopere, folgere: [], sperret, bestilt: new Set() }).kjopere
}

// ETT TRYKK FOR Å SLÅ AV E-POST OM DROPPET (src/api/varsler/bestilling/[nokkel]/route.ts). Nøkkelen er bestillingens id
// og en signatur laget med nøkkelen til kvitteringen, så den kan ikke gjettes, og ikke brukes til noe annet enn å slå
// av. Lenken står nederst i e-postene til kjøperne og i List-Unsubscribe.
const avsignatur = (kvittering_nokkel: string) =>
  createHmac("sha256", kvittering_nokkel).update("droppvarsel-av").digest("base64url").slice(0, 32)

export const avnokkel = (bestilling: { id: string; nokkel: string }) => `${bestilling.id}.${avsignatur(bestilling.nokkel)}`

export const idFraAvnokkel = (nokkel: string) => nokkel.split(".")[0] ?? ""

export function avnokkelStemmer(nokkel: unknown, bestilling: { id: string; nokkel: string | null }) {
  if (typeof nokkel !== "string" || !bestilling.nokkel) {
    return false
  }
  const ventet = Buffer.from(avnokkel({ id: bestilling.id, nokkel: bestilling.nokkel }))
  const fatt = Buffer.from(nokkel)
  return ventet.length === fatt.length && timingSafeEqual(ventet, fatt)
}

// Lenken og feltene i toppen av e-posten. Null når bestillingen ikke har nøkkel (ordre fra før nøklene fantes).
export function avmeldingForKjoper(container: MedusaContainer, bestilling: { id: string; nokkel: string | null }) {
  if (!bestilling.nokkel) {
    return null
  }
  const lenke = `${backendadresse(container)}/varsler/bestilling/${avnokkel({ id: bestilling.id, nokkel: bestilling.nokkel })}`
  return {
    lenke,
    headers: { "List-Unsubscribe": `<${lenke}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  }
}

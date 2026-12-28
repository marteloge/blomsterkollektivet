import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// HENT SELV (docs/kasse.md, «Hent selv»). Hovedbonden og medbøndene kan ha hvert sitt hentested i droppet
// (src/modules/dropp/models/hentested.ts). I Medusa er henting én fraktmåte per dropp til 0 kr, i et leveringssett av
// typen pickup på hovedbondens lagersted (src/workflows/kasse/sikre-fraktmate.ts). Hvilket sted kunden valgte, står i
// shipping_method.data.hentested_id. Den manuelle fraktleverandøren og Medusas egne ruter lagrer hva som helst der, så
// valget er aldri bevis alene: kontrollerFrakt (src/lib/kasse.ts) godtar henting bare til et aktivt sted i droppet,
// med stedets adresse på brettet. Da er det trygt å lese hentested_id på en ordre.
//
// Bonden på hentestedet får tilgang gjennom stedet: bonde_id på stedet må være hennes egen fra innloggingen. Hun ser
// nummer, navn, telefon og det som er i pakken for bestillingene som hentes hos henne, ikke e-post og ikke beløp.
// Filen henter ingenting fra de andre lib-filene, så alle kan bruke den.

export type Hentested = {
  id: string
  dropp_id: string
  bonde_id: string
  navn: string
  adresse: string
  postnummer: string
  poststed: string
  merknad: string | null
  aktiv: boolean
}

export const HENTESTEDFELT = ["id", "dropp_id", "bonde_id", "navn", "adresse", "postnummer", "poststed", "merknad", "aktiv"]

// Det kunden og bonden ser om stedet på bestillingen. Hvilken bonde som har stedet, står ikke her: tilgangen sjekkes
// med Hentested i backend, og ingen side trenger den.
export type Henting = Pick<Hentested, "id" | "navn" | "adresse" | "postnummer" | "poststed" | "merknad">

export const tilHenting = (h: Hentested): Henting => ({
  id: h.id,
  navn: h.navn,
  adresse: h.adresse,
  postnummer: h.postnummer,
  poststed: h.poststed,
  merknad: h.merknad,
})

// hentested_id i data på en fraktlinje, eller null.
export const hentestedIdFra = (data: unknown) => {
  const id = (data as { hentested_id?: unknown } | null | undefined)?.hentested_id
  return typeof id === "string" && id ? id : null
}

// Hentestedet bestillingen hentes på: det første i fraktlinjene. En ordre har én fraktlinje (kontrollerFrakt).
export const hentestedIdForOrdre = (o: object) => {
  const linjer = "shipping_methods" in o && Array.isArray(o.shipping_methods) ? (o.shipping_methods as unknown[]) : []
  for (const linje of linjer) {
    const id = linje && typeof linje === "object" && "data" in linje ? hentestedIdFra(linje.data) : null
    if (id) {
      return id
    }
  }
  return null
}

// Et sted kunden kan velge: i dette droppet, og slått på.
export const gyldigHentested = (hentesteder: Hentested[], dropp_id: string, id: string | null) =>
  (id && hentesteder.find((h) => h.id === id && h.dropp_id === dropp_id && h.aktiv)) || null

// Adressen på brettet er hentestedets: gaten, postnummeret og poststedet. Navnet og telefonen er kundens.
export const erHentestedetsAdresse = (
  a: { address_1: string; postal_code: string; city: string } | null | undefined,
  h: Pick<Hentested, "adresse" | "postnummer" | "poststed">
) => !!a && a.address_1 === h.adresse.trim() && a.postal_code === h.postnummer.trim() && a.city === h.poststed.trim()

// HVEM KAN MERKE EN BESTILLING. Hovedbonden pakker alt og kan merke alle sine bestillinger. Bonden på hentestedet kan
// merke det som hentes hos henne som klar til henting («sendt» uten sporingsnummer i Medusa) og som hentet, men ikke
// pakke det: pakkingen er hovedbondens. Hun må fortsatt være med i droppet, og stedet må høre til ordrens dropp.
// Alle andre finner ikke bestillingen.
export type Merking = "pakket" | "sendt" | "hentet"
export type Rolle = "hovedbonde" | "hentested"

export function rolleForOrdre(
  o: {
    hovedbonde_id: string | null
    ordre_dropp_id: string | null
    medbonder: string[]
    sted: Pick<Hentested, "bonde_id" | "dropp_id"> | null
  },
  bonde_id: string
): Rolle | null {
  if (o.hovedbonde_id && o.hovedbonde_id === bonde_id) {
    return "hovedbonde"
  }
  const s = o.sted
  return s && s.bonde_id === bonde_id && !!o.ordre_dropp_id && s.dropp_id === o.ordre_dropp_id && o.medbonder.includes(bonde_id)
    ? "hentested"
    : null
}

export function kanMerke(rolle: Rolle, ny: Merking, henting: boolean) {
  if (ny === "hentet") {
    return henting
  }
  return rolle === "hovedbonde" || (ny === "sendt" && henting)
}

// STATUSREGLENE når rollen er godtatt: pakket bare fra betalt, sendt (klar til henting) fra betalt eller pakket, og
// hentet bare fra klar og bare én gang. Bonden på hentestedet merker klar først når hovedbonden har pakket, så ingen
// får beskjed om å hente noe som ikke er pakket. Gir nøkkelen til feilmeldingen, eller null når det er lov.
export function merkingsfeil(o: {
  rolle: Rolle
  ny: Merking
  henting: boolean
  status: string
  hentet_at: string | null
}) {
  if (o.rolle === "hentested" && o.ny === "sendt" && o.status === "betalt") {
    return "feil.ordre.ikkePakket" as const
  }
  const lov = o.ny === "pakket" ? ["betalt"] : o.ny === "sendt" ? ["betalt", "pakket"] : ["sendt"]
  if (lov.includes(o.status) && !(o.ny === "hentet" && o.hentet_at)) {
    return null
  }
  return o.ny === "pakket"
    ? ("feil.ordre.kanIkkePakkes" as const)
    : o.ny === "hentet"
      ? ("feil.ordre.kanIkkeHentes" as const)
      : o.henting
        ? ("feil.ordre.kanIkkeKlar" as const)
        : ("feil.ordre.kanIkkeSendes" as const)
}

// Stedene kunden kan velge: slått på, hos hovedbonden eller en medbonde som fortsatt er med, og hos en bonde som er
// godkjent. En medbonde som er tatt ut av droppet, eller en bonde som ikke lenger er godkjent, har ikke noe å hente.
export const aktiveIDroppet = (
  hentesteder: Hentested[],
  d: { hovedbonde_id: string | null; medbonder: string[]; godkjente: Set<string> }
) =>
  hentesteder.filter(
    (h) => h.aktiv && d.godkjente.has(h.bonde_id) && (h.bonde_id === d.hovedbonde_id || d.medbonder.includes(h.bonde_id))
  )

type Rad = Record<string, unknown> & { id: string }

const tilHentested = (h: Rad, dropp_id?: string): Hentested => ({
  id: h.id,
  dropp_id: (h.dropp_id as string | undefined) ?? dropp_id ?? "",
  bonde_id: h.bonde_id as string,
  navn: h.navn as string,
  adresse: h.adresse as string,
  postnummer: h.postnummer as string,
  poststed: h.poststed as string,
  merknad: (h.merknad as string | null) ?? null,
  aktiv: h.aktiv === true,
})

// Stedene med id-ene, også de som er slått av: en bestilling peker på stedet den ble gjort med.
export async function lesHentestederMedId(container: MedusaContainer, ider: string[]): Promise<Hentested[]> {
  if (!ider.length) {
    return []
  }
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "hentested",
    fields: HENTESTEDFELT,
    filters: { id: [...new Set(ider)] },
  })
  return (data as Rad[]).map((h) => tilHentested(h))
}

// Stedene kunden kan velge i droppet: slått på, og hos en bonde som fortsatt er med i droppet. En medbonde som er tatt
// ut av droppet, har ikke lenger noe å hente.
export async function lesAktiveHentesteder(container: MedusaContainer, dropp_id: string): Promise<Hentested[]> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "dropp",
    fields: ["id", "bonde.id", "medbonder.bonde_id", ...HENTESTEDFELT.map((f) => `hentesteder.${f}`)],
    filters: { id: dropp_id },
  })
  const dropp = data[0] as
    | { id: string; bonde?: { id: string } | null; medbonder?: ({ bonde_id: string } | null)[]; hentesteder?: (Rad | null)[] }
    | undefined
  if (!dropp) {
    return []
  }
  const alle = (dropp.hentesteder ?? []).flatMap((h) => (h ? [tilHentested(h, dropp.id)] : []))
  const { data: bonder } = alle.length
    ? await container.resolve(ContainerRegistrationKeys.QUERY).graph({
        entity: "bonde",
        fields: ["id"],
        filters: { id: [...new Set(alle.map((h) => h.bonde_id))], status: "godkjent" },
      })
    : { data: [] }
  return aktiveIDroppet(alle, {
    hovedbonde_id: dropp.bonde?.id ?? null,
    medbonder: (dropp.medbonder ?? []).flatMap((m) => (m ? [m.bonde_id] : [])),
    godkjente: new Set(bonder.map((b) => b.id)),
  }).sort((a, b) => a.navn.localeCompare(b.navn, "nb"))
}

import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { lesDroppliste } from "./dropp"

// BØNDENE slik bondens egne sider og administrator ser dem. Her leses det bare.
// Endringer gjøres i arbeidsflytene i src/workflows/bonde.

const BONDEFELT = [
  "id", "handle", "merke", "navn", "sted", "omtale", "bilde", "bilde_fokus", "bilde_zoom", "instagram", "status",
  "facebook", "nettside", "epost", "telefon", "firmanavn", "orgnr", "adresse", "postnummer", "poststed",
  "created_at",
  "dropps.handle", "dropps.navn", "dropps.status", "dropps.apner_at", "dropps.frist_at", "dropps.sendes",
  "customers.id", "customers.email", "customers.first_name", "customers.last_name",
]

async function lesRader(container: MedusaContainer, filters: Record<string, unknown>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "bonde", fields: BONDEFELT, filters })
  return data
}

type Bonderad = Awaited<ReturnType<typeof lesRader>>[number]

const felles = (bonde: Bonderad) => ({
  handle: bonde.handle,
  merke: bonde.merke,
  navn: bonde.navn,
  sted: bonde.sted,
  omtale: bonde.omtale,
  bilde: bonde.bilde,
  bilde_fokus: bonde.bilde_fokus,
  bilde_zoom: bonde.bilde_zoom,
  instagram: bonde.instagram,
  facebook: bonde.facebook,
  nettside: bonde.nettside,
  epost: bonde.epost,
  telefon: bonde.telefon,
  firmanavn: bonde.firmanavn,
  orgnr: bonde.orgnr,
  adresse: bonde.adresse,
  postnummer: bonde.postnummer,
  poststed: bonde.poststed,
  status: bonde.status,
  dropp: (bonde.dropps ?? []).flatMap((dropp) =>
    dropp
      ? [
          {
            handle: dropp.handle,
            navn: dropp.navn,
            status: dropp.status,
            apner_at: dropp.apner_at,
            frist_at: dropp.frist_at,
            sendes: dropp.sendes,
          },
        ]
      : []
  ),
})

// Bonden kontoen hører til, eller null. Det er dette som avgjør om en innlogget kunde får bondens sider.
export async function lesBondeForKunde(container: MedusaContainer, kunde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "customer", fields: ["bonde.id"], filters: { id: kunde_id } })
  const id = data[0]?.bonde?.id
  if (!id) {
    return null
  }
  const [bonde] = await lesRader(container, { id })
  return bonde ? felles(bonde) : null
}

// Bondens side i butikken: profilen til en godkjent bonde, og droppene hennes slik forsiden viser dem. Null ellers.
// Gateadressen og postnummeret er ikke med. Om de skal vises for kundene, avgjør Marte. Til da står bare poststedet.
export async function lesOffentligBonde(container: MedusaContainer, handle: string) {
  const [bonde] = await lesRader(container, { handle, status: "godkjent" })
  if (!bonde) {
    return null
  }
  const handles = (bonde.dropps ?? []).flatMap((dropp) => (dropp ? [dropp.handle] : []))
  return {
    handle: bonde.handle,
    merke: bonde.merke,
    navn: bonde.navn,
    sted: bonde.sted,
    omtale: bonde.omtale,
    bilde: bonde.bilde,
    bilde_fokus: bonde.bilde_fokus,
    bilde_zoom: bonde.bilde_zoom,
    instagram: bonde.instagram,
    facebook: bonde.facebook,
    nettside: bonde.nettside,
    epost: bonde.epost,
    telefon: bonde.telefon,
    firmanavn: bonde.firmanavn,
    orgnr: bonde.orgnr,
    poststed: bonde.poststed,
    dropp: handles.length ? await lesDroppliste(container, { handle: handles }) : [],
  }
}

// Bøndene i butikken: bare de godkjente, og bare det som står på profilen. Ingen selgeropplysninger, e-post eller telefon.
export async function lesOffentligeBonder(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "bonde",
    fields: ["handle", "merke", "navn", "sted", "omtale", "bilde", "bilde_fokus", "bilde_zoom"],
    filters: { status: "godkjent" },
  })
  return data
    .sort((a, b) => a.merke.localeCompare(b.merke, "nb"))
    .map((bonde) => ({
      handle: bonde.handle,
      merke: bonde.merke,
      navn: bonde.navn,
      sted: bonde.sted,
      omtale: bonde.omtale,
      bilde: bonde.bilde,
      bilde_fokus: bonde.bilde_fokus,
      bilde_zoom: bonde.bilde_zoom,
    }))
}

// Bondens ruter for dropp gjelder bare kontoer som hører til en godkjent bonde.
export async function krevGodkjentBonde(container: MedusaContainer, kunde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "customer",
    fields: ["bonde.id", "bonde.handle", "bonde.status"],
    filters: { id: kunde_id },
  })
  const bonde = data[0]?.bonde
  if (bonde?.status !== "godkjent") {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Kontoen hører ikke til en godkjent bonde")
  }
  return { id: bonde.id, handle: bonde.handle }
}

// Alle bøndene, for administrator: søknadene først, og hvem som har tilgang til hver av dem.
export async function lesBonderForAdmin(container: MedusaContainer) {
  const rekke = { soknad: 0, godkjent: 1, avvist: 2 }
  return (await lesRader(container, {}))
    .sort((a, b) => rekke[a.status] - rekke[b.status] || a.merke.localeCompare(b.merke, "nb"))
    .map((bonde) => ({
      id: bonde.id,
      ...felles(bonde),
      sokt_at: bonde.created_at,
      medlemmer: (bonde.customers ?? []).flatMap((kunde) =>
        kunde
          ? [{ id: kunde.id, epost: kunde.email, navn: [kunde.first_name, kunde.last_name].filter(Boolean).join(" ") }]
          : []
      ),
    }))
}

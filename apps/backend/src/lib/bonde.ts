import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// BØNDENE slik bondens egne sider og administrator ser dem. Her leses det bare.
// Endringer gjøres i arbeidsflytene i src/workflows/bonde.

// Adressen til en bonde lages av merkenavnet: «Blomster i Byen» blir «blomster-i-byen».
export const tilHandle = (merke: string) =>
  merke
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/å/g, "a")
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

const BONDEFELT = [
  "id", "handle", "merke", "navn", "sted", "omtale", "bilde", "bilde_fokus", "bilde_zoom", "instagram", "status",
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

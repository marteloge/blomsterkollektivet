import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { sortnokkel, Utkast } from "../workflows/dropp/skjema"

// SØKNADENE om dropp slik bonden og administrator ser dem. Her leses det bare.
// Endringer gjøres i arbeidsflytene i src/workflows/dropp/droppsoknad.ts.

const SOKNADSFELT = [
  "id", "navn", "innhold", "sendes", "status", "merknad", "utkast", "nokkel", "dropp_handle", "created_at", "updated_at",
  "bonde.id", "bonde.handle", "bonde.merke",
]

async function lesRader(container: MedusaContainer, filters: Record<string, unknown>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "droppsoknad", fields: SOKNADSFELT, filters })
  return data
}

type Soknadsrad = Awaited<ReturnType<typeof lesRader>>[number]

// Utkastet lagres som JSON, og er alltid skrevet gjennom utkastSkjema (lagreUtkastWorkflow).
const utkastI = (rad: Soknadsrad) => (rad.utkast as Utkast | null) ?? null

const tilSoknad = (rad: Soknadsrad) => ({
  id: rad.id,
  navn: rad.navn,
  innhold: rad.innhold,
  sendes: rad.sendes,
  status: rad.status,
  merknad: rad.merknad,
  utkast: utkastI(rad),
  nokkel: rad.nokkel,
  dropp: rad.dropp_handle,
  created_at: rad.created_at,
  updated_at: rad.updated_at,
})

const nyesteForst = (a: Soknadsrad, b: Soknadsrad) =>
  new Date(b.created_at).getTime() - new Date(a.created_at).getTime()

// Søknadene til én bonde, nyeste først.
export async function lesSoknaderForBonde(container: MedusaContainer, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "bonde",
    fields: ["droppsoknads.id"],
    filters: { id: bonde_id },
  })
  const ids = (data[0]?.droppsoknads ?? []).flatMap((soknad) => (soknad ? [soknad.id] : []))
  if (!ids.length) {
    return []
  }
  return (await lesRader(container, { id: ids })).sort(nyesteForst).map(tilSoknad)
}

// Én søknad, bare hvis den er bondens.
export async function lesSoknadForBonde(container: MedusaContainer, id: string, bonde_id: string) {
  const [rad] = await lesRader(container, { id })
  return rad?.bonde?.id === bonde_id ? tilSoknad(rad) : null
}

// Søknaden med utkastet og bonden, for forhåndsvisningen. Gir null uten riktig nøkkel.
export async function lesSoknadMedNokkel(container: MedusaContainer, id: string, nokkel: string) {
  const [rad] = await lesRader(container, { id })
  return rad && nokkel && rad.nokkel === nokkel ? { utkast: utkastI(rad), bonde_id: rad.bonde?.id ?? null } : null
}

// Alle søknadene, for administrator. De som venter på henne, står først.
export async function lesSoknaderForAdmin(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const rader = await lesRader(container, {})
  const venter = (rad: Soknadsrad) => (rad.status === "soknad" || rad.status === "til_godkjenning" ? 0 : 1)

  // Utkastene har bare adressene til sortene. Administrator skal se navnene.
  const sorter = [...new Set(rader.flatMap((rad) => utkastI(rad)?.varer.map((vare) => vare.sort) ?? []))]
  const { data: funnet } = sorter.length
    ? await query.graph({
        entity: "plantesort",
        fields: ["handle", "fullt_navn", "art.handle"],
        filters: { handle: sorter },
      })
    : { data: [] }
  const navn = new Map(funnet.map((sort) => [sortnokkel({ art: sort.art.handle, sort: sort.handle }), sort.fullt_navn]))

  return rader
    .sort((a, b) => venter(a) - venter(b) || nyesteForst(a, b))
    .map((rad) => {
      const utkast = utkastI(rad)
      return {
        ...tilSoknad(rad),
        bonde: rad.bonde ? { id: rad.bonde.id, handle: rad.bonde.handle, merke: rad.bonde.merke } : null,
        forhandsvisning: utkast
          ? `${config.admin.storefrontUrl}/forhandsvis/${rad.id}?nokkel=${encodeURIComponent(rad.nokkel)}`
          : null,
        sortnavn: Object.fromEntries(
          (utkast?.varer ?? []).flatMap((vare) => {
            const fullt = navn.get(sortnokkel(vare))
            return fullt ? [[sortnokkel(vare), fullt]] : []
          })
        ),
      }
    })
}

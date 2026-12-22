import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { sortnokkel, Utkast } from "../workflows/dropp/skjema"
import { lesSortstatus } from "./sortforslag"

// SØKNADENE om dropp slik bonden og administrator ser dem. Her leses det bare.
// Endringer gjøres i arbeidsflytene i src/workflows/dropp/droppsoknad.ts.

const SOKNADSFELT = [
  "id", "navn", "innhold", "sendes", "sorter", "prising", "sending", "pakking", "status", "merknad", "utkast",
  "nokkel", "dropp_handle", "rettet_at", "forrige",
  "created_at", "updated_at",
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

// Søknader fra før antallet kom med, har bare adressene.
const sorterI = (rad: Soknadsrad) =>
  ((rad.sorter as { art: string; sort: string; antall?: number }[] | null) ?? []).map((sort) => ({
    art: sort.art,
    sort: sort.sort,
    antall: sort.antall ?? 0,
  }))
// Sortene søknaden gjelder: de fra søknaden til utkastet finnes, så de i utkastet.
const gjeldende = (rad: Soknadsrad) => utkastI(rad)?.varer ?? sorterI(rad)
// Sortene i søknaden før bonden rettet den. Administrator ser navnene på dem som er tatt bort.
const forrigeSorter = (rad: Soknadsrad) =>
  (rad.forrige as { sorter?: { art: string; sort: string }[] } | null)?.sorter ?? []

type Sortstatus = Awaited<ReturnType<typeof lesSortstatus>>

const tilSoknad = (rad: Soknadsrad, status: Sortstatus) => ({
  id: rad.id,
  navn: rad.navn,
  innhold: rad.innhold,
  sendes: rad.sendes,
  sorter: sorterI(rad),
  prising: rad.prising,
  sending: rad.sending,
  pakking: rad.pakking,
  status: rad.status,
  merknad: rad.merknad,
  utkast: utkastI(rad),
  // Sortene som ikke er godkjent i plantebiblioteket ennå. Droppet kan ikke legges ut før de er det.
  venter: rad.status === "lagt_ut" ? [] : gjeldende(rad).map(sortnokkel).filter((nokkel) => !status.get(nokkel)?.klar),
  nokkel: rad.nokkel,
  dropp: rad.dropp_handle,
  // Når bonden sist rettet søknaden etter en beskjed, og hva den var før det (navn, sendes, sorter og planen).
  rettet_at: rad.rettet_at,
  forrige: (rad.forrige as Record<string, unknown> | null) ?? null,
  created_at: rad.created_at,
  updated_at: rad.updated_at,
})

// Én spørring for alle sortene i søknadene som skal vises.
const statusFor = (container: MedusaContainer, rader: Soknadsrad[]) =>
  lesSortstatus(container, rader.flatMap((rad) => [...gjeldende(rad), ...forrigeSorter(rad)]))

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
  const rader = await lesRader(container, { id: ids })
  const status = await statusFor(container, rader)
  return rader.sort(nyesteForst).map((rad) => tilSoknad(rad, status))
}

// Én søknad, bare hvis den er bondens.
export async function lesSoknadForBonde(container: MedusaContainer, id: string, bonde_id: string) {
  const [rad] = await lesRader(container, { id })
  return rad?.bonde?.id === bonde_id ? tilSoknad(rad, await statusFor(container, [rad])) : null
}

// Søknaden med utkastet og bonden, for forhåndsvisningen. Gir null uten riktig nøkkel.
export async function lesSoknadMedNokkel(container: MedusaContainer, id: string, nokkel: string) {
  const [rad] = await lesRader(container, { id })
  return rad && nokkel && rad.nokkel === nokkel ? { utkast: utkastI(rad), bonde_id: rad.bonde?.id ?? null } : null
}

// Alle søknadene, for administrator. De som venter på henne, står først.
export async function lesSoknaderForAdmin(container: MedusaContainer) {
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const rader = await lesRader(container, {})
  const venter = (rad: Soknadsrad) => (rad.status === "soknad" || rad.status === "til_godkjenning" ? 0 : 1)
  // Søknadene og utkastene har bare adressene til sortene. Administrator skal se navnene.
  const status = await statusFor(container, rader)

  return rader
    .sort((a, b) => venter(a) - venter(b) || nyesteForst(a, b))
    .map((rad) => {
      const utkast = utkastI(rad)
      return {
        ...tilSoknad(rad, status),
        bonde: rad.bonde ? { id: rad.bonde.id, handle: rad.bonde.handle, merke: rad.bonde.merke } : null,
        forhandsvisning: utkast
          ? `${config.admin.storefrontUrl}/forhandsvis/${rad.id}?nokkel=${encodeURIComponent(rad.nokkel)}`
          : null,
        sortnavn: Object.fromEntries(
          [...gjeldende(rad), ...forrigeSorter(rad)].flatMap((sort) => {
            const fullt = status.get(sortnokkel(sort))?.fullt_navn
            return fullt ? [[sortnokkel(sort), fullt]] : []
          })
        ),
      }
    })
}

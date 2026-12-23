import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// MEDBØNDENE: bøndene som selger sammen med eieren av droppet (src/modules/dropp/models/medbonde.ts). bonde_id er ikke
// en lenke, så bøndene leses for seg. Bare godkjente bønder er med. Alt som sier hvem et dropp er fra (butikken og
// e-postene), bruker dette, så begge bøndene står når droppet har to. Hovedbonden er fortsatt selgeren alene.
// Filen henter ingenting fra de andre lib-filene, så alle kan bruke den.

// Det butikken viser om en bonde ved droppet: hvem, hvor, portrettet og lenkene.
export const BONDEFELT = [
  "handle", "merke", "navn", "sted", "omtale", "bilde", "bilde_fokus", "bilde_zoom", "instagram", "facebook", "nettside",
] as const
// Feltene slik de står i bondemodellen (src/modules/bonde/models/bonde.ts).
type Bondefelt = {
  handle: string
  merke: string
  navn: string
  sted: string
  omtale: string | null
  bilde: string | null
  bilde_fokus: string | null
  bilde_zoom: number | null
  instagram: string | null
  facebook: string | null
  nettside: string | null
}

export const profil = (bonde: Bondefelt): Bondefelt => ({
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
})

type Medbonderad = { bonde_id: string } | null

// Bøndene bak radene, per bonde-id. Ett kall, også når radene kommer fra flere dropp.
export async function lesMedbondekart(container: MedusaContainer, rader: Medbonderad[]) {
  const ider = [...new Set(rader.flatMap((m) => (m ? [m.bonde_id] : [])))]
  const { data } = ider.length
    ? await container
        .resolve(ContainerRegistrationKeys.QUERY)
        .graph({ entity: "bonde", fields: ["id", ...BONDEFELT], filters: { id: ider, status: "godkjent" } })
    : { data: [] }
  return new Map(data.map((bonde) => [bonde.id, { id: bonde.id, ...profil(bonde) }]))
}
export type Medbondekart = Awaited<ReturnType<typeof lesMedbondekart>>

// Medbøndene i ett dropp, etter merket, så rekkefølgen er den samme hver gang.
export const medbonderI = (kart: Medbondekart, rader: Medbonderad[]) =>
  rader
    .flatMap((m) => {
      const bonde = m && kart.get(m.bonde_id)
      return bonde ? [bonde] : []
    })
    .sort((a, b) => a.merke.localeCompare(b.merke, "nb"))

// Medbøndene i ett dropp, lest for seg.
export const lesMedbonderI = async (container: MedusaContainer, rader: Medbonderad[]) =>
  medbonderI(await lesMedbondekart(container, rader), rader)

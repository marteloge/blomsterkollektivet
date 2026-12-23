import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { KART_MODULE } from "../modules/kart"
import type KartService from "../modules/kart/service"
import { TILBUDSTYPER } from "../workflows/bondeside/skjema"
import { fase, kanBestilles } from "./fase"

// KARTET OVER BØNDENE (/bonde, docs/kart.md). Her leses det bare. Punktene regnes ut i src/workflows/kart.

type Punkt = { lat: number; lon: number }

// Avstanden i luftlinje i kilometer (haversine, jordradius 6371 km).
export function avstandKm(a: Punkt, b: Punkt) {
  const r = Math.PI / 180
  const dLat = (b.lat - a.lat) * r
  const dLon = (b.lon - a.lon) * r
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

type Toppen = { tittel?: string; sted?: string } | null
type Besoket = { adresse?: string } | null

// Alle godkjente bønder til listen og kartet på /bonde, sortert på merket. Ingen postnummer: nålen står i området,
// og gateadressen er bare med når hun har valgt å vise hele adressen under Besøk. punkt er null uten postnummer, og
// da står hun i listen, men ikke på kartet. dropp er det åpne droppet med den nærmeste fristen.
// omtale og bilde_zoom er med for «Om oss», som viser de samme bøndene.
export async function lesKartbonder(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const kart: KartService = container.resolve(KART_MODULE)
  const { data } = await query.graph({
    entity: "bonde",
    fields: [
      "id", "handle", "merke", "navn", "sted", "omtale", "bilde", "bilde_fokus", "bilde_zoom", "land", "adresse",
      "postnummer", "poststed", "tilbudstyper", "dropps.handle", "dropps.navn", "dropps.status", "dropps.frist_at",
      "dropps.stenger_at",
      "dropps.medbonder.bonde_id",
    ],
    filters: { status: "godkjent" },
  })
  const ider = data.map((bonde) => bonde.id)
  const [sider, punkter] = await Promise.all([
    ider.length ? bonder.listBondesides({ bonde_id: ider }, { select: ["bonde_id", "topp", "besok"] }) : [],
    kart.lesBondepunkter(ider),
  ])
  const sideFor = new Map(sider.map((side) => [side.bonde_id, side]))
  const na = Date.now()
  type Droppet = NonNullable<NonNullable<(typeof data)[number]["dropps"]>[number]>
  const apne = (dropp: Droppet | null): Droppet[] => (dropp && kanBestilles(dropp, na) ? [dropp] : [])
  // Åpne dropp der bonden er medbonde, teller som bondens egne (src/modules/dropp/models/medbonde.ts).
  const somMedbonde = new Map<string, Droppet[]>()
  for (const dropp of data.flatMap((bonde) => (bonde.dropps ?? []).flatMap(apne))) {
    for (const medbonde of dropp.medbonder ?? []) {
      if (medbonde) {
        somMedbonde.set(medbonde.bonde_id, [...(somMedbonde.get(medbonde.bonde_id) ?? []), dropp])
      }
    }
  }
  return data
    .sort((a, b) => a.merke.localeCompare(b.merke, "nb"))
    .map((bonde) => {
      const side = sideFor.get(bonde.id)
      const topp = (side?.topp ?? null) as Toppen
      const hele = ((side?.besok ?? null) as Besoket)?.adresse === "hele"
      const tilbud = (bonde.tilbudstyper ?? []) as string[]
      // Det med nærmest frist først. Et dropp uten frist står sist.
      const frist = (dropp: Droppet) => (dropp.frist_at ? new Date(dropp.frist_at).getTime() : Infinity)
      const apent = [...(bonde.dropps ?? []).flatMap(apne), ...(somMedbonde.get(bonde.id) ?? [])].sort(
        (a, b) => frist(a) - frist(b)
      )[0]
      return {
        handle: bonde.handle,
        merke: bonde.merke,
        navn: bonde.navn,
        tittel: topp?.tittel || null,
        sted: topp?.sted || bonde.sted,
        land: bonde.land,
        omtale: bonde.omtale,
        bilde: bonde.bilde,
        bilde_fokus: bonde.bilde_fokus,
        bilde_zoom: bonde.bilde_zoom,
        adresse:
          hele && bonde.adresse
            ? [bonde.adresse, [bonde.postnummer, bonde.poststed].filter(Boolean).join(" ")].filter(Boolean).join(", ")
            : null,
        punkt: punkter.get(bonde.id) ?? null,
        tilbudstyper: TILBUDSTYPER.filter((type) => tilbud.includes(type)),
        dropp: apent
          ? { handle: apent.handle, navn: apent.navn, frist: apent.frist_at, stenger: apent.stenger_at, fase: fase(apent, na) }
          : null,
      }
    })
}

import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import BondePlantesort from "../links/bonde-plantesort"
import { nyanserFor } from "./nyanser"

// SORTENE BØNDENE HAR FORESLÅTT, slik bonden og administrator ser dem. Her leses det bare.
// Endringer gjøres i arbeidsflytene i src/workflows/plantebibliotek/sortforslag.ts.

const FORSLAGSFELT = [
  "id", "handle", "navn", "fullt_navn", "farge", "fargegrupper", "nyanser", "blomst_cm_min", "blomst_cm_max",
  "hoyde_cm_min", "hoyde_cm_max", "egenskaper", "omtale", "status", "merknad", "created_at",
  "rettet_at", "forrige",
  "serie.navn",
  "art.handle", "art.latinsk_navn", "art.navn", "art.levetid", "art.bruk", "art.lys",
  "art.hoyde_cm_min", "art.hoyde_cm_max", "art.planteavstand_cm", "art.blomstring_fra", "art.blomstring_til",
  "art.herdighet", "art.omtale", "art.dyrkerad", "art.status",
  "art.slekt.id", "art.slekt.handle", "art.slekt.navn", "art.slekt.latinsk_navn",
  "bilder.id", "bilder.url", "bilder.rolle", "bilder.rettighet", "bilder.kilde", "bilder.kreditering",
  "bilder.ki_generert", "bilder.rekkefolge", "bilder.status",
  "bonde.id", "bonde.handle", "bonde.merke",
]

async function lesRader(container: MedusaContainer, filters: Record<string, unknown>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "plantesort", fields: FORSLAGSFELT, filters })
  return data
}

type Forslagsrad = Awaited<ReturnType<typeof lesRader>>[number]

const bilderI = (rad: Forslagsrad) =>
  rad.bilder.flatMap((bilde) => (bilde ? [bilde] : [])).sort((a, b) => a.rekkefolge - b.rekkefolge)

const nyesteForst = (a: Forslagsrad, b: Forslagsrad) =>
  new Date(b.created_at).getTime() - new Date(a.created_at).getTime()

// Sortene som er lenket til en bonde, er de som er foreslått av en bonde.
async function forslagsider(container: MedusaContainer, bonde_id?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: BondePlantesort.entryPoint,
    fields: ["plantesort_id"],
    filters: bonde_id ? { bonde_id } : {},
  })
  return data.map((lenke) => lenke.plantesort_id)
}

// Bondens egne forslag, nyeste først.
export async function lesForslagForBonde(container: MedusaContainer, bonde_id: string) {
  const ids = await forslagsider(container, bonde_id)
  if (!ids.length) {
    return []
  }
  return (await lesRader(container, { id: ids })).sort(nyesteForst).map((rad) => {
    const bilder = bilderI(rad)
    return {
      id: rad.id,
      art: rad.art.handle,
      sort: rad.handle,
      // Adressen til oppslaget når sorten er godkjent: /blomst/<slekt>/<sort>.
      slekt: rad.art.slekt.handle,
      fullt_navn: rad.fullt_navn,
      artsnavn: rad.art.latinsk_navn,
      status: rad.status,
      merknad: rad.merknad,
      // Portrettet om det finnes, ellers det første bildet hun lastet opp.
      bilde: (bilder.find((bilde) => bilde.rolle === "portrett") ?? bilder[0])?.url ?? null,
      created_at: rad.created_at,
      rettet_at: rad.rettet_at,
      // Det hun sendte, så skjemaet kan fylles ut når hun skal rette forslaget. Bare når det skal rettes.
      retting:
        rad.status === "rettes"
          ? {
              sort: {
                fullt_navn: rad.fullt_navn,
                serie: rad.serie?.navn ?? null,
                farge: rad.farge ?? "",
                fargegrupper: rad.fargegrupper,
                nyanser: nyanserFor(rad),
                blomst_cm_min: rad.blomst_cm_min,
                blomst_cm_max: rad.blomst_cm_max,
                hoyde_cm_min: rad.hoyde_cm_min,
                hoyde_cm_max: rad.hoyde_cm_max,
                egenskaper: rad.egenskaper,
                omtale: rad.omtale,
              },
              // Fakta om arten når den er ny og foreslått sammen med sorten. Det latinske navnet kan hun ikke rette.
              art:
                rad.art.status === "foreslatt"
                  ? {
                      navn: rad.art.navn,
                      levetid: rad.art.levetid,
                      bruk: rad.art.bruk,
                      lys: rad.art.lys,
                      hoyde_cm_min: rad.art.hoyde_cm_min,
                      hoyde_cm_max: rad.art.hoyde_cm_max,
                      planteavstand_cm: rad.art.planteavstand_cm,
                      blomstring_fra: rad.art.blomstring_fra,
                      blomstring_til: rad.art.blomstring_til,
                      herdighet: rad.art.herdighet,
                      omtale: rad.art.omtale,
                      dyrkerad: rad.art.dyrkerad,
                    }
                  : null,
              bilder: bilder.map((bilde) => ({
                url: bilde.url,
                rettighet: bilde.rettighet,
                kilde: bilde.kilde,
                kreditering: bilde.kreditering,
                ki_generert: bilde.ki_generert,
              })),
            }
          : null,
    }
  })
}

// Artene bonden kan legge en ny sort under: alle som er godkjent, og de hun selv har foreslått.
// levetid og bruk er med for forslagene til merkelapper i oppsettet og endringsskjemaet for et dropp.
export async function lesValgbareArter(container: MedusaContainer, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: arter } = await query.graph({
    entity: "planteart",
    fields: [
      "id", "handle", "latinsk_navn", "navn", "status", "levetid", "bruk", "serier.navn", "sorter.id", "sorter.status",
    ],
    filters: { status: ["godkjent", "foreslatt"] },
  })
  const egne = new Set(await forslagsider(container, bonde_id))
  return arter
    .filter(
      (art) =>
        art.status === "godkjent" || art.sorter.some((sort) => sort && sort.status !== "avvist" && egne.has(sort.id))
    )
    .sort((a, b) => a.latinsk_navn.localeCompare(b.latinsk_navn, "nb"))
    .map((art) => ({
      handle: art.handle,
      latinsk_navn: art.latinsk_navn,
      navn: art.navn,
      status: art.status as "godkjent" | "foreslatt",
      levetid: art.levetid,
      bruk: art.bruk,
      serier: art.serier.flatMap((serie) => (serie ? [serie.navn] : [])),
    }))
}

// Alle forslagene, for administrator. De som ikke er behandlet, står først.
export async function lesForslagForAdmin(container: MedusaContainer) {
  const ids = await forslagsider(container)
  if (!ids.length) {
    return []
  }
  const venter = (rad: Forslagsrad) => (rad.status === "foreslatt" ? 0 : 1)
  const rader = await lesRader(container, { id: ids })
  // Slektene som alt har en godkjent art. De andre er nye, og da velger administrator navnet og adressen.
  // Et eget oppslag, for veien sort → art → slekt → arter går i ring og fylles ikke ut i ett.
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: slekter } = await query.graph({
    entity: "planteslekt",
    fields: ["id", "arter.status"],
    filters: { id: [...new Set(rader.map((rad) => rad.art.slekt.id))] },
  })
  const etablert = new Set(
    slekter.filter((slekt) => slekt.arter.some((art) => art?.status === "godkjent")).map((slekt) => slekt.id)
  )
  return rader
    .sort((a, b) => venter(a) - venter(b) || nyesteForst(a, b))
    .map((rad) => ({
      id: rad.id,
      status: rad.status,
      merknad: rad.merknad,
      created_at: rad.created_at,
      // Når bonden sist rettet forslaget, og forslaget slik det var før det. Administrator ser hva som er endret.
      rettet_at: rad.rettet_at,
      forrige: (rad.forrige as Record<string, unknown> | null) ?? null,
      bonde: rad.bonde ? { id: rad.bonde.id, handle: rad.bonde.handle, merke: rad.bonde.merke } : null,
      sort: {
        handle: rad.handle,
        navn: rad.navn,
        fullt_navn: rad.fullt_navn,
        serie: rad.serie?.navn ?? null,
        farge: rad.farge ?? "",
        fargegrupper: rad.fargegrupper,
        nyanser: nyanserFor(rad),
        blomst_cm_min: rad.blomst_cm_min,
        blomst_cm_max: rad.blomst_cm_max,
        hoyde_cm_min: rad.hoyde_cm_min,
        hoyde_cm_max: rad.hoyde_cm_max,
        egenskaper: rad.egenskaper,
        omtale: rad.omtale,
      },
      art: {
        handle: rad.art.handle,
        status: rad.art.status,
        latinsk_navn: rad.art.latinsk_navn,
        navn: rad.art.navn,
        levetid: rad.art.levetid,
        bruk: rad.art.bruk,
        lys: rad.art.lys,
        hoyde_cm_min: rad.art.hoyde_cm_min,
        hoyde_cm_max: rad.art.hoyde_cm_max,
        planteavstand_cm: rad.art.planteavstand_cm,
        blomstring_fra: rad.art.blomstring_fra,
        blomstring_til: rad.art.blomstring_til,
        herdighet: rad.art.herdighet,
        omtale: rad.art.omtale,
        dyrkerad: rad.art.dyrkerad,
        slekt: {
          handle: rad.art.slekt.handle,
          navn: rad.art.slekt.navn,
          latinsk_navn: rad.art.slekt.latinsk_navn,
          ny: !etablert.has(rad.art.slekt.id),
        },
      },
      bilder: bilderI(rad).map((bilde) => ({
        id: bilde.id,
        url: bilde.url,
        rolle: bilde.rolle,
        rettighet: bilde.rettighet,
        kilde: bilde.kilde,
        kreditering: bilde.kreditering,
        ki_generert: bilde.ki_generert,
      })),
    }))
}

type Nokkel = { art: string; sort: string }
export const nokkelFor = (ref: Nokkel) => `${ref.art}/${ref.sort}`

// Hvor sortene står i biblioteket, etter «art/sort». En sort er klar når både den og arten er godkjent.
// «egen» er bonden som foreslo den. Sorter som ikke finnes, er ikke med i svaret.
export async function lesSortstatus(container: MedusaContainer, sorter: Nokkel[]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const funnet = new Map<string, { fullt_navn: string; klar: boolean; avvist: boolean; foreslatt_av: string | null }>()
  if (!sorter.length) {
    return funnet
  }
  const { data } = await query.graph({
    entity: "plantesort",
    fields: ["handle", "fullt_navn", "status", "art.handle", "art.status", "bonde.id"],
    filters: { handle: [...new Set(sorter.map((sort) => sort.sort))] },
  })
  for (const sort of data) {
    funnet.set(nokkelFor({ art: sort.art.handle, sort: sort.handle }), {
      fullt_navn: sort.fullt_navn,
      klar: sort.status === "godkjent" && sort.art.status === "godkjent",
      avvist: sort.status === "avvist" || sort.art.status === "avvist",
      foreslatt_av: sort.bonde?.id ?? null,
    })
  }
  return funnet
}

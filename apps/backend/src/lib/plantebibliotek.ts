import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import type PlantebibliotekService from "../modules/plantebibliotek/service"
import { lesSelgesI } from "./dropp"
import { tilHandle } from "./handle"
import { feil } from "./tekster"

// PLANTEBIBLIOTEKET slik butikken leser det: slekter, og sortene under dem. Adressene er /blomst/<slekt> og
// /blomst/<slekt>/<sort>. Bare det som er godkjent, er med: en sort er synlig når både den og arten er godkjent,
// og en slekt er synlig når den har minst én slik sort.

// Slektsnavnet er det første ordet i det latinske artsnavnet: «Scabiosa» i «Scabiosa atropurpurea».
// Stor forbokstav og resten små, så «scabiosa» og «Scabiosa» blir samme slekt.
export function slektsnavnI(latinsk_navn: string) {
  const ord = latinsk_navn.trim().split(/\s+/)[0] ?? ""
  return ord.charAt(0).toUpperCase() + ord.slice(1).toLowerCase()
}

export async function finnSlekt(bibliotek: PlantebibliotekService, artsnavn: string) {
  const [slekt] = await bibliotek.listPlanteslekts({ latinsk_navn: slektsnavnI(artsnavn) }, { take: 1 })
  return slekt ?? null
}

// Slekten en ny art hører til. Finnes den ikke, lages den med det latinske navnet som adresse.
// Administrator kan velge et annet ord når hun godkjenner arten (Marte 2026-12-19).
export async function finnEllerLagSlekt(bibliotek: PlantebibliotekService, artsnavn: string) {
  const funnet = await finnSlekt(bibliotek, artsnavn)
  if (funnet) {
    return { id: funnet.id, ny: false }
  }
  const latinsk_navn = slektsnavnI(artsnavn)
  const kort = tilHandle(latinsk_navn)
  if (!kort) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.latinskSlekt")
  }
  // Adressen kan være tatt av en slekt som har fått et annet ord enn sitt latinske navn.
  const opptatt = (await bibliotek.listPlanteslekts({ handle: kort }, { take: 1 })).length > 0
  const slekt = await bibliotek.createPlanteslekts({
    handle: opptatt ? `${kort}-slekt` : kort,
    navn: latinsk_navn,
    latinsk_navn,
  })
  return { id: slekt.id, ny: true }
}

// Alle sortene i en slekt, uansett art og status. Adressen til en sort må være ledig blant disse, for sortene
// i en slekt deler adresse: /blomst/<slekt>/<sort>.
export async function sorterISlekt(bibliotek: PlantebibliotekService, slekt_id: string) {
  const arter = await bibliotek.listPlantearts({ slekt_id }, { relations: ["sorter"] })
  return arter.flatMap((art) => art.sorter)
}

type MedStatus = { status: string } | null
const godkjente = <T extends MedStatus>(liste: T[]) =>
  liste.filter((ting): ting is NonNullable<T> => ting?.status === "godkjent")

type Bilderad = { url: string; rolle: string; status: string; rekkefolge: number } | null
const bilderI = <T extends Bilderad>(bilder: T[]) => godkjente(bilder).sort((a, b) => a.rekkefolge - b.rekkefolge)
const portrettI = (bilder: Bilderad[]) => bilderI(bilder).find((bilde) => bilde.rolle === "portrett")?.url ?? null

const sist = (...tider: (Date | string | null | undefined)[]) =>
  new Date(Math.max(...tider.flatMap((tid) => (tid ? [new Date(tid).getTime()] : []))))

// SPRÅK: lesingene for butikken tar språket kunden ber om (req.locale, fra ?locale=sv-SE eller headeren
// x-medusa-locale). Query bytter da ut tekstene som er oversatt i Medusa-admin, og lar resten stå på norsk.
// Oversettelsen finnes med id-en, så hvert nivå som har tekst som kan oversettes, må ha med id.

// Slektene som har noe å vise, alfabetisk. Sortene er med, så sidekartet kan lages av ett kall.
export async function lesSlekter(container: MedusaContainer, locale?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "planteslekt",
    fields: [
      "id", "handle", "navn", "latinsk_navn", "updated_at",
      "arter.status", "arter.updated_at",
      "arter.sorter.handle", "arter.sorter.fullt_navn", "arter.sorter.status", "arter.sorter.updated_at",
      "arter.sorter.bilder.url", "arter.sorter.bilder.rolle", "arter.sorter.bilder.status",
      "arter.sorter.bilder.rekkefolge",
    ],
  }, { locale })
  return data
    .flatMap((slekt) => {
      const arter = godkjente(slekt.arter)
      const sorter = arter
        .flatMap((art) => godkjente(art.sorter))
        .sort((a, b) => a.fullt_navn.localeCompare(b.fullt_navn, "nb"))
      if (!sorter.length) {
        return []
      }
      return [
        {
          handle: slekt.handle,
          navn: slekt.navn,
          latinsk_navn: slekt.latinsk_navn,
          antall_sorter: sorter.length,
          // Et blomsterhode til lenken på forsiden av biblioteket.
          portrett: portrettI(sorter[0].bilder),
          updated_at: sist(slekt.updated_at, ...arter.map((art) => art.updated_at), ...sorter.map((s) => s.updated_at)),
          sorter: sorter.map((sort) => ({ handle: sort.handle, fullt_navn: sort.fullt_navn, updated_at: sort.updated_at })),
        },
      ]
    })
    .sort((a, b) => a.navn.localeCompare(b.navn, "nb"))
}

// Siden for en slekt: artene med fakta og dyrkeråd, sortene under hver art, og droppene som selger noe fra slekten.
export async function lesSlekt(container: MedusaContainer, handle: string, locale?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "planteslekt",
    fields: [
      "id", "handle", "navn", "latinsk_navn", "andre_navn", "omtale", "updated_at",
      "arter.*",
      "arter.serier.id", "arter.serier.handle", "arter.serier.navn", "arter.serier.omtale", "arter.serier.foredler",
      "arter.sorter.id", "arter.sorter.handle", "arter.sorter.navn", "arter.sorter.fullt_navn", "arter.sorter.farge",
      "arter.sorter.fargegrupper", "arter.sorter.blomst_cm_min", "arter.sorter.blomst_cm_max",
      "arter.sorter.hoyde_cm_min", "arter.sorter.hoyde_cm_max", "arter.sorter.egenskaper", "arter.sorter.status",
      "arter.sorter.updated_at", "arter.sorter.serie.handle", "arter.sorter.serie.navn",
      "arter.sorter.bilder.*",
    ],
    filters: { handle },
  }, { locale })
  const slekt = data[0]
  const arter = godkjente(slekt?.arter ?? [])
    .map((art) => ({ ...art, sorter: godkjente(art.sorter) }))
    .filter((art) => art.sorter.length > 0)
    .sort((a, b) => a.latinsk_navn.localeCompare(b.latinsk_navn, "nb"))
  if (!slekt || !arter.length) {
    return null
  }
  const alle = arter.flatMap((art) => art.sorter)
  return {
    handle: slekt.handle,
    navn: slekt.navn,
    latinsk_navn: slekt.latinsk_navn,
    andre_navn: slekt.andre_navn,
    omtale: slekt.omtale,
    updated_at: sist(slekt.updated_at, ...arter.map((art) => art.updated_at), ...alle.map((sort) => sort.updated_at)),
    arter: arter.map(({ id: _id, status: _status, slekt_id: _slekt, created_at: _laget, deleted_at: _slettet, sorter, serier, ...art }) => ({
      ...art,
      // Bare seriene som har en sort å vise.
      serier: serier.flatMap((serie) =>
        serie && sorter.some((sort) => sort.serie?.handle === serie.handle)
          ? [{ handle: serie.handle, navn: serie.navn, omtale: serie.omtale, foredler: serie.foredler }]
          : []
      ),
      sorter: sorter
        .map(({ id: _sortId, status: _sortstatus, ...sort }) => ({ ...sort, bilder: bilderI(sort.bilder) }))
        .sort((a, b) => a.fullt_navn.localeCompare(b.fullt_navn, "nb")),
    })),
    selges_i: await lesSelgesI(container, alle.map((sort) => sort.id)),
  }
}

// Hvor mange andre sorter fra slekten sortssiden lenker til.
const MAKS_ANDRE = 12

// Oppslaget for en sort, funnet med adressen (slekt og sort) eller med nøkkelen søknader og utkast bruker
// (art og sort). Har arten, serien, bildene, droppene den selges i, og andre sorter i slekten.
export async function lesSortoppslag(
  container: MedusaContainer,
  hvor: { slekt: string; sort: string } | { art: string; sort: string },
  locale?: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "plantesort",
    fields: [
      "*", "art.*", "art.slekt.id", "art.slekt.handle", "art.slekt.navn", "art.slekt.latinsk_navn", "serie.*",
      "bilder.*",
    ],
    filters: { handle: hvor.sort, status: "godkjent" },
  }, { locale })
  const sort = data.find(
    (rad) =>
      rad.art.status === "godkjent" &&
      ("slekt" in hvor ? rad.art.slekt.handle === hvor.slekt : rad.art.handle === hvor.art)
  )
  if (!sort) {
    return null
  }

  const { data: arter } = await query.graph({
    entity: "planteart",
    fields: [
      "sorter.id", "sorter.handle", "sorter.fullt_navn", "sorter.farge", "sorter.status", "sorter.serie_id",
      "sorter.bilder.url", "sorter.bilder.rolle", "sorter.bilder.status", "sorter.bilder.rekkefolge",
    ],
    filters: { slekt_id: sort.art.slekt.id, status: "godkjent" },
  })
  // Sortene i samme serie står først. Det er dem kunden oftest vil sammenligne med.
  const sammeSerie = (andre: { serie_id: string | null }) => (sort.serie_id && andre.serie_id === sort.serie_id ? 0 : 1)
  const andre = arter
    .flatMap((art) => godkjente(art.sorter))
    .filter((annen) => annen.id !== sort.id)
    .sort((a, b) => sammeSerie(a) - sammeSerie(b) || a.fullt_navn.localeCompare(b.fullt_navn, "nb"))

  return {
    ...sort,
    bilder: bilderI(sort.bilder),
    selges_i: await lesSelgesI(container, sort.id),
    i_slekten: andre.slice(0, MAKS_ANDRE).map((annen) => ({
      handle: annen.handle,
      fullt_navn: annen.fullt_navn,
      farge: annen.farge,
      portrett: portrettI(annen.bilder),
    })),
    antall_i_slekten: andre.length + 1,
  }
}

// Slektene slik administrator ser dem: også de som ikke er synlige ennå, med artene under.
export async function lesSlekterForAdmin(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const { data } = await query.graph({
    entity: "planteslekt",
    fields: [
      "id", "handle", "navn", "latinsk_navn", "andre_navn", "omtale",
      "arter.latinsk_navn", "arter.navn", "arter.status", "arter.sorter.status",
    ],
  })
  return data
    .map((slekt) => {
      // En art som er avvist, hører ikke til noe sted. En slekt som bare har slike, er det ingenting å rette på.
      const arter = slekt.arter.flatMap((art) => (art && art.status !== "avvist" ? [art] : []))
      const antall_sorter = godkjente(arter).flatMap((art) => godkjente(art.sorter)).length
      return {
        id: slekt.id,
        handle: slekt.handle,
        navn: slekt.navn,
        latinsk_navn: slekt.latinsk_navn,
        andre_navn: slekt.andre_navn,
        omtale: slekt.omtale,
        arter: arter.map((art) => ({ latinsk_navn: art.latinsk_navn, navn: art.navn, status: art.status })),
        antall_sorter,
        // Siden /blomst/<slekt> finnes når slekten har minst én godkjent sort i en godkjent art.
        synlig: antall_sorter > 0,
        lenke: `${config.admin.storefrontUrl}/blomst/${slekt.handle}`,
      }
    })
    .filter((slekt) => slekt.arter.length > 0)
    .sort((a, b) => a.navn.localeCompare(b.navn, "nb"))
}

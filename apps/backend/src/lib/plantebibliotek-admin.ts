import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { lesOversettelser } from "../workflows/plantebibliotek/oversettelse"
import { nyanserFor } from "./nyanser"

// ARTENE slik administrator retter dem på siden Plantebibliotek: de godkjente artene med seriene og de godkjente
// sortene, den norske teksten, og oversettelsene ved siden av. Det som venter, behandles under «Forslag».
export async function lesArterForAdmin(container: MedusaContainer, id?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const { data } = await query.graph({
    entity: "planteart",
    fields: [
      "id", "handle", "latinsk_navn", "navn", "andre_navn", "familie", "levetid", "bruk", "lys",
      "hoyde_cm_min", "hoyde_cm_max", "planteavstand_cm", "blomstring_fra", "blomstring_til", "herdighet",
      "kulde", "vaseliv_dager_min", "vaseliv_dager_max", "omtale", "dyrkerad", "status", "updated_at",
      "slekt.handle", "slekt.navn",
      "serier.id", "serier.handle", "serier.navn", "serier.omtale", "serier.foredler", "serier.updated_at",
      "sorter.id", "sorter.handle", "sorter.navn", "sorter.fullt_navn", "sorter.andre_navn", "sorter.farge",
      "sorter.fargegrupper", "sorter.nyanser", "sorter.blomst_cm_min", "sorter.blomst_cm_max", "sorter.hoyde_cm_min",
      "sorter.hoyde_cm_max", "sorter.egenskaper", "sorter.omtale", "sorter.status", "sorter.updated_at",
      "sorter.serie.id",
      "sorter.bilder.url", "sorter.bilder.rolle", "sorter.bilder.status", "sorter.bilder.rekkefolge",
    ],
    filters: id ? { id, status: "godkjent" } : { status: "godkjent" },
  })
  const ider = data.flatMap((art) => [
    art.id,
    ...art.serier.flatMap((serie) => (serie ? [serie.id] : [])),
    ...art.sorter.flatMap((sort) => (sort ? [sort.id] : [])),
  ])
  const oversettelser = await lesOversettelser(container, ider)
  const butikk = config.admin.storefrontUrl

  return data
    .map((art) => {
      const sorter = art.sorter
        .flatMap((sort) => (sort?.status === "godkjent" ? [sort] : []))
        .sort((a, b) => a.fullt_navn.localeCompare(b.fullt_navn, "nb"))
      const serier = art.serier
        .flatMap((serie) => (serie ? [serie] : []))
        .sort((a, b) => a.navn.localeCompare(b.navn, "nb"))
      return {
        id: art.id,
        handle: art.handle,
        latinsk_navn: art.latinsk_navn,
        navn: art.navn,
        andre_navn: art.andre_navn,
        familie: art.familie,
        levetid: art.levetid,
        bruk: art.bruk,
        lys: art.lys,
        hoyde_cm_min: art.hoyde_cm_min,
        hoyde_cm_max: art.hoyde_cm_max,
        planteavstand_cm: art.planteavstand_cm,
        blomstring_fra: art.blomstring_fra,
        blomstring_til: art.blomstring_til,
        herdighet: art.herdighet,
        kulde: art.kulde,
        vaseliv_dager_min: art.vaseliv_dager_min,
        vaseliv_dager_max: art.vaseliv_dager_max,
        omtale: art.omtale,
        dyrkerad: art.dyrkerad,
        updated_at: art.updated_at,
        slekt: { handle: art.slekt.handle, navn: art.slekt.navn },
        lenke: `${butikk}/blomst/${art.slekt.handle}`,
        oversettelser: oversettelser[art.id] ?? {},
        serier: serier.map((serie) => ({
          id: serie.id,
          handle: serie.handle,
          navn: serie.navn,
          omtale: serie.omtale,
          foredler: serie.foredler,
          updated_at: serie.updated_at,
          antall_sorter: sorter.filter((sort) => sort.serie?.id === serie.id).length,
          oversettelser: oversettelser[serie.id] ?? {},
        })),
        sorter: sorter.map((sort) => {
          const portrett = sort.bilder
            .flatMap((bilde) => (bilde?.status === "godkjent" && bilde.rolle === "portrett" ? [bilde] : []))
            .sort((a, b) => a.rekkefolge - b.rekkefolge)[0]
          return {
            id: sort.id,
            handle: sort.handle,
            navn: sort.navn,
            fullt_navn: sort.fullt_navn,
            andre_navn: sort.andre_navn,
            serie_id: sort.serie?.id ?? null,
            farge: sort.farge,
            fargegrupper: sort.fargegrupper,
            nyanser: nyanserFor(sort),
            blomst_cm_min: sort.blomst_cm_min,
            blomst_cm_max: sort.blomst_cm_max,
            hoyde_cm_min: sort.hoyde_cm_min,
            hoyde_cm_max: sort.hoyde_cm_max,
            egenskaper: sort.egenskaper,
            omtale: sort.omtale,
            updated_at: sort.updated_at,
            // Bildene som ble lagt inn med biblioteket, ligger i butikken (/bibliotek/…). Opplastede har full adresse.
            portrett: portrett ? (portrett.url.startsWith("/") ? `${butikk}${portrett.url}` : portrett.url) : null,
            lenke: `${butikk}/blomst/${art.slekt.handle}/${sort.handle}`,
            oversettelser: oversettelser[sort.id] ?? {},
          }
        }),
      }
    })
    .sort((a, b) => a.latinsk_navn.localeCompare(b.latinsk_navn, "nb"))
}

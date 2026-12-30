import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { lesFrilagt } from "../lib/plantebibliotek-frilagt"
import { PLANTEBIBLIOTEK_MODULE } from "../modules/plantebibliotek"
import type PlantebibliotekService from "../modules/plantebibliotek/service"

// Følger de nye blomsterhodene fra Marte 2026-12-28 inn i et bibliotek som ble lagt inn med legg-inn-scoop.ts før
// den datoen. Filene ligger i butikkens public/bibliotek og har samme adresser som før, så butikken må være lagt ut
// først. Skriptet gjør tre ting:
//   1. Tar bort krediteringen på hodene til Scoop-sortene. Marte vil ikke ha den synlig ved hodene. Rettigheten står
//      fortsatt som uavklart, og stilkbildene er Danzigers og krediteres som før.
//   2. Legger inn Mascarpone Scoop, som manglet, med hodet sitt. Den har ikke noe stilkbilde.
//   3. Tar Raspberry Ripple Scoop ut av biblioteket. Den er ikke i bestillingen hos Kolster. Selges den i et dropp,
//      står den urørt.
// Kjør fra apps/backend:  pnpm exec medusa exec ./src/scripts/oppdater-scoop-hoder.ts
// Trygg å kjøre flere ganger: det som er gjort, gjøres ikke på nytt.

const ART = "scabiosa-atropurpurea"
const NY = "mascarpone-scoop"
const UT = "raspberry-ripple-scoop"

export default async function oppdaterScoopHoder({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  // Søkeindeksen over sortene (src/search/plantesort.ts) får endringene rett herfra. En hendelse sendt fra et skript
  // når ikke fram til Medusa som kjører, når hendelsene ligger i minnet.
  const sok = container.resolve(Modules.SEARCH)
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)

  const [art] = await bibliotek.listPlantearts({ handle: ART }, { relations: ["serier", "sorter", "sorter.bilder"] })
  if (!art) {
    logger.info(`Plantebiblioteket har ikke ${ART}. Ingenting er endret.`)
    return
  }

  const krediterte = art.sorter
    .flatMap((sort) => sort.bilder)
    .filter((bilde) => bilde.rolle === "portrett" && bilde.url.startsWith(`/bibliotek/${ART}/`) && bilde.kreditering)
  if (krediterte.length) {
    await bibliotek.updatePlantebildes(krediterte.map((bilde) => ({ id: bilde.id, kreditering: null })))
  }
  logger.info(`Tok bort krediteringen på ${krediterte.length} hoder.`)

  if (art.sorter.some((sort) => sort.handle === NY)) {
    logger.info(`${NY} finnes fra før.`)
  } else {
    const serie = art.serier.find((s) => s.handle === "scoop")
    if (!serie) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Fant ikke serien scoop i ${ART}`)
    }
    const url = `/bibliotek/${ART}/${NY}-portrett.webp`
    const frilagt = await lesFrilagt(container, [url])
    const sort = await bibliotek.createPlantesorts({
      handle: NY,
      navn: "Mascarpone",
      fullt_navn: "Mascarpone Scoop",
      farge: "kremhvit",
      fargegrupper: ["hvit"],
      nyanser: ["kremhvit"],
      blomst_cm_min: 6,
      blomst_cm_max: 7,
      status: "godkjent",
      art_id: art.id,
      serie_id: serie.id,
    })
    try {
      await bibliotek.createPlantebildes({
        url,
        rolle: "portrett",
        alt: "Blomsten til Mascarpone Scoop",
        rettighet: "uavklart",
        ki_generert: false,
        frilagt: frilagt.get(url) ?? null,
        sort_id: sort.id,
      })
    } catch (feil) {
      // En godkjent sort uten hode skal ikke stå igjen.
      await bibliotek.deletePlantesorts(sort.id)
      throw feil
    }
    await sok.ingest({ name: "plantesort.created", data: { id: sort.id } })
    logger.info(`La inn ${NY}. Frilagt: ${frilagt.get(url) ?? "ikke lest"}.`)
  }

  const ut = art.sorter.find((sort) => sort.handle === UT)
  if (!ut) {
    logger.info(`${UT} er ikke i biblioteket.`)
    return
  }
  const { data: varer } = await query.graph({ entity: "droppvare", fields: ["id", "plantesort.id"] })
  const selges = varer.filter((vare) => vare.plantesort?.id === ut.id).length
  if (selges) {
    logger.warn(`${UT} er med i ${selges} droppvarer og står urørt.`)
    return
  }
  if (ut.bilder.length) {
    await bibliotek.softDeletePlantebildes(ut.bilder.map((bilde) => bilde.id))
  }
  await bibliotek.softDeletePlantesorts(ut.id)
  await sok.ingest({ name: "plantesort.deleted", data: { id: ut.id } })
  logger.info(`Tok ${UT} ut av biblioteket.`)
}

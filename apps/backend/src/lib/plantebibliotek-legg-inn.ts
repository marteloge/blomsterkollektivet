import { MedusaContainer } from "@medusajs/framework"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import type { KULDE } from "../modules/plantebibliotek/models/felles"
import { PLANTEBIBLIOTEK_MODULE } from "../modules/plantebibliotek"
import type PlantebibliotekService from "../modules/plantebibliotek/service"
import { leggInnPlanteartWorkflow } from "../workflows/plantebibliotek/legg-inn-planteart"
import { medFarger, type ArtInn } from "../workflows/plantebibliotek/skjema"
import { sorterISlekt } from "./plantebibliotek"
import { lesFrilagt } from "./plantebibliotek-frilagt"

// Legger en liste arter med serier, sorter og hoder inn i plantebiblioteket fra et skript (src/scripts/legg-inn-*.ts).
// Trygg å kjøre flere ganger: en art, en serie eller en sort som finnes, lages ikke på nytt, og fakta som alt står
// på en art, skrives ikke over. En art som fantes fra før, får bare fylt de tomme feltene, og en serie som fantes,
// får bare foredleren når den står tom.

// En art slik skjemaet tar den imot, pluss kulde og vaseliv. De to står ikke i skjemaet, for bonden skal ikke
// foreslå dem.
export type ArtMedFakta = ArtInn & {
  kulde?: (typeof KULDE)[number]
  vaseliv_dager_min?: number
  vaseliv_dager_max?: number
}

// Feltene på arten som fylles når de står tomme på en art som finnes fra før.
const ARTSFAKTA = [
  "navn", "familie", "hoyde_cm_min", "hoyde_cm_max", "planteavstand_cm", "blomstring_fra", "blomstring_til",
  "herdighet", "kulde", "vaseliv_dager_min", "vaseliv_dager_max", "omtale", "dyrkerad",
] as const

export const leggInnArter = async (container: MedusaContainer, arter: ArtMedFakta[]) => {
  // Søkeindeksen over sortene (src/search/plantesort.ts) får sortene rett herfra. En hendelse sendt fra et skript
  // når ikke fram til Medusa som kjører, når hendelsene ligger i minnet.
  const sok = container.resolve(Modules.SEARCH)
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
  const tall = { arter: 0, serier: 0, sorter: 0, fantes: 0 }

  for (const { kulde, vaseliv_dager_min, vaseliv_dager_max, ...art } of arter) {
    const kontrollert = { kulde: kulde ?? null, vaseliv_dager_min: vaseliv_dager_min ?? null, vaseliv_dager_max: vaseliv_dager_max ?? null }
    const [finnes] = await bibliotek.listPlantearts({ handle: art.handle }, { relations: ["serier", "sorter"] })

    if (!finnes) {
      const { result } = await leggInnPlanteartWorkflow(container).run({ input: art })
      await bibliotek.updatePlantearts({ id: result.art_id, ...kontrollert })
      for (const id of result.sort_ids) {
        await sok.ingest({ name: "plantesort.created", data: { id } })
      }
      tall.arter += 1
      tall.serier += result.serie_ids.length
      tall.sorter += result.sort_ids.length
      continue
    }

    const fakta: Record<string, unknown> = { ...art, ...kontrollert }
    const tomme = Object.fromEntries(
      ARTSFAKTA.filter((felt) => finnes[felt] == null && fakta[felt] != null).map((felt) => [felt, fakta[felt]])
    )
    const lister = Object.fromEntries(
      (["bruk", "lys", "andre_navn"] as const)
        .filter((felt) => !finnes[felt]?.length && art[felt]?.length)
        .map((felt) => [felt, art[felt]])
    )
    await bibliotek.updatePlantearts({ id: finnes.id, ...tomme, ...lister })

    const serieId = new Map(finnes.serier.map((serie) => [serie.handle, serie.id]))
    for (const serie of art.serier ?? []) {
      const gammel = finnes.serier.find((s) => s.handle === serie.handle)
      if (!gammel) {
        serieId.set(serie.handle, (await bibliotek.createPlanteseries({ ...serie, art_id: finnes.id })).id)
        tall.serier += 1
      } else if (!gammel.foredler && serie.foredler) {
        await bibliotek.updatePlanteseries({ id: gammel.id, foredler: serie.foredler })
      }
    }

    // Sortene i en slekt deler adresse, /blomst/<slekt>/<sort>.
    const tatt = new Set((await sorterISlekt(bibliotek, finnes.slekt_id)).map((sort) => sort.handle))
    const nye = (art.sorter ?? []).filter((sort) => !tatt.has(sort.handle))
    tall.fantes += (art.sorter ?? []).length - nye.length
    const frilagt = await lesFrilagt(container, nye.flatMap((sort) => (sort.bilder ?? []).map((bilde) => bilde.url)))
    for (const { serie, bilder, ...sort } of nye) {
      if (serie && !serieId.has(serie)) {
        throw new MedusaError(MedusaError.Types.INVALID_DATA, `${sort.handle} viser til serien ${serie}, som ikke står i ${art.handle}`)
      }
      // Sorten går ikke gjennom skjemaet her, så fargene settes som der: fargegruppene følger nyansene.
      const lagret = await bibliotek.createPlantesorts({
        ...medFarger(sort),
        art_id: finnes.id,
        serie_id: serie ? serieId.get(serie) : null,
      })
      try {
        await bibliotek.createPlantebildes(
          (bilder ?? []).map((bilde, i) => ({ ...bilde, frilagt: frilagt.get(bilde.url) ?? null, rekkefolge: i, sort_id: lagret.id }))
        )
      } catch (feil) {
        // En godkjent sort uten hode skal ikke stå igjen.
        await bibliotek.deletePlantesorts(lagret.id)
        throw feil
      }
      await sok.ingest({ name: "plantesort.created", data: { id: lagret.id } })
      tall.sorter += 1
    }
    // Artens fakta står i søkedokumentet til sortene som fantes fra før.
    for (const sort of finnes.sorter) {
      await sok.ingest({ name: "plantesort.updated", data: { id: sort.id } })
    }
  }

  return tall
}

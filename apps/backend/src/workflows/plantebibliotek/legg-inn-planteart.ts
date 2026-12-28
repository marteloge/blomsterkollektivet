import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { MedusaError } from "@medusajs/framework/utils"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { slektsnavnI, sorterISlekt } from "../../lib/plantebibliotek"
import { lesFrilagt } from "../../lib/plantebibliotek-frilagt"
import { valider } from "../../lib/valider"
import { PLANTEBIBLIOTEK_MODULE } from "../../modules/plantebibliotek"
import type PlantebibliotekService from "../../modules/plantebibliotek/service"
import { Art, ArtInn, artSkjema } from "./skjema"

// Legger en art inn i plantebiblioteket, med seriene, sortene og bildene sine, i ett løp.
// Går noe galt underveis, tas alt som ble opprettet, bort igjen. Arten må ikke finnes fra før.

const validerPlanteartStep = createStep("valider-planteart", async (inn: ArtInn) => {
  return new StepResponse(valider(artSkjema, inn))
})

// slekt_id er bare satt når slekten ble laget her. En slekt som fantes fra før, skal stå igjen ved opprydding.
type Opprettet = { slekt_id: string | null; art_id: string; serie_ids: string[]; sort_ids: string[]; bilde_ids: string[] }

const opprettPlanteartStep = createStep(
  "opprett-planteart",
  async (art: Art, { container }) => {
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const opprettet: Opprettet = { slekt_id: null, art_id: "", serie_ids: [], sort_ids: [], bilde_ids: [] }
    const { serier, sorter, bilder, slekt, ...felter } = art

    // Sortene i en slekt deler adresse, /blomst/<slekt>/<sort>, så adressene må være ledige i hele slekten.
    const [finnes] = await bibliotek.listPlanteslekts({ latinsk_navn: slektsnavnI(slekt.latinsk_navn) }, { take: 1 })
    if (finnes) {
      const tatt = new Set((await sorterISlekt(bibliotek, finnes.id)).map((sort) => sort.handle))
      const kolliderer = sorter.filter((sort) => tatt.has(sort.handle)).map((sort) => sort.handle)
      if (kolliderer.length) {
        throw new MedusaError(
          MedusaError.Types.DUPLICATE_ERROR,
          `Slekten ${finnes.navn} har allerede sorter med adressene ${kolliderer.join(", ")}`
        )
      }
    }
    const frilagt = new Map(
      await Promise.all(
        [...bilder, ...sorter.flatMap((sort) => sort.bilder)].map(
          async (bilde) => [bilde.url, await lesFrilagt(container, bilde.url)] as const
        )
      )
    )

    // Rydder selv hvis et av kallene under feiler, for da kjøres ikke kompenseringen til dette steget.
    try {
      let slekt_id = finnes?.id
      if (!slekt_id) {
        slekt_id = (await bibliotek.createPlanteslekts({ ...slekt, latinsk_navn: slektsnavnI(slekt.latinsk_navn) })).id
        opprettet.slekt_id = slekt_id
      }
      opprettet.art_id = (await bibliotek.createPlantearts({ ...felter, slekt_id })).id

      const lagredeSerier = await bibliotek.createPlanteseries(
        serier.map((serie) => ({ ...serie, art_id: opprettet.art_id }))
      )
      opprettet.serie_ids = lagredeSerier.map((serie) => serie.id)
      const serieId = new Map(lagredeSerier.map((serie) => [serie.handle, serie.id]))

      const lagredeSorter = await bibliotek.createPlantesorts(
        sorter.map(({ serie, bilder: _bilder, ...sort }) => ({
          ...sort,
          art_id: opprettet.art_id,
          serie_id: serie ? serieId.get(serie) : null,
        }))
      )
      opprettet.sort_ids = lagredeSorter.map((sort) => sort.id)
      const sortId = new Map(lagredeSorter.map((sort) => [sort.handle, sort.id]))

      const lagredeBilder = await bibliotek.createPlantebildes([
        ...bilder.map((bilde, i) => ({
          ...bilde,
          frilagt: frilagt.get(bilde.url) ?? null,
          rekkefolge: i,
          art_id: opprettet.art_id,
        })),
        ...sorter.flatMap((sort) =>
          sort.bilder.map((bilde, i) => ({
            ...bilde,
            frilagt: frilagt.get(bilde.url) ?? null,
            rekkefolge: i,
            sort_id: sortId.get(sort.handle),
          }))
        ),
      ])
      opprettet.bilde_ids = lagredeBilder.map((bilde) => bilde.id)
    } catch (feil) {
      await rydd(bibliotek, opprettet)
      throw feil
    }
    return new StepResponse(opprettet, opprettet)
  },
  async (opprettet, { container }) => {
    if (opprettet) {
      await rydd(container.resolve(PLANTEBIBLIOTEK_MODULE), opprettet)
    }
  }
)

// Barna først, så det de peker på.
async function rydd(bibliotek: PlantebibliotekService, opprettet: Opprettet) {
  if (opprettet.bilde_ids.length) {
    await bibliotek.deletePlantebildes(opprettet.bilde_ids)
  }
  if (opprettet.sort_ids.length) {
    await bibliotek.deletePlantesorts(opprettet.sort_ids)
  }
  if (opprettet.serie_ids.length) {
    await bibliotek.deletePlanteseries(opprettet.serie_ids)
  }
  if (opprettet.art_id) {
    await bibliotek.deletePlantearts(opprettet.art_id)
  }
  if (opprettet.slekt_id) {
    await bibliotek.deletePlanteslekts(opprettet.slekt_id)
  }
}

export const leggInnPlanteartWorkflow = createWorkflow("legg-inn-planteart", function (inn: ArtInn) {
  const art = validerPlanteartStep(inn)
  const opprettet = opprettPlanteartStep(art)
  // Søkeindeksen over sortene lytter på denne (src/search/plantesort.ts).
  const sorter = transform({ opprettet }, ({ opprettet }) => opprettet.sort_ids.map((id) => ({ id })))
  emitEventStep({ eventName: "plantesort.created", data: sorter })
  return new WorkflowResponse(opprettet)
})

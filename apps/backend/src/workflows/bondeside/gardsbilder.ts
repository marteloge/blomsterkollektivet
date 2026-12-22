import { MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { feil } from "../../lib/tekster"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { endreGardsbildeSkjema, nyttGardsbildeSkjema } from "./skjema"

// BILDENE under «Bilder» på bondens side. Selve filen lastes opp først (/store/bonde/bilder), og adressen lagres her.

const MAKS = 200

type Nytt = z.output<typeof nyttGardsbildeSkjema> & { bonde_id: string }
type Endring = z.output<typeof endreGardsbildeSkjema> & { id: string; bonde_id: string }

async function finnBilde(bonder: BondeService, id: string, bonde_id: string) {
  const [bilde] = await bonder.listGardsbildes({ id, bonde_id }, { take: 1 })
  if (!bilde) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeGardsbildet")
  }
  return bilde
}

// Et nytt bilde legges sist.
const opprettGardsbildeStep = createStep(
  "opprett-gardsbilde",
  async ({ bonde_id, ...bilde }: Nytt, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const finnes = await bonder.listGardsbildes({ bonde_id }, { select: ["rekkefolge"] })
    if (finnes.length >= MAKS) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.side.forMangeBilder", { antall: MAKS })
    }
    const rekkefolge = finnes.reduce((hoyest, b) => Math.max(hoyest, b.rekkefolge + 1), 0)
    const nytt = await bonder.createGardsbildes({ bonde_id, ...bilde, rekkefolge })
    return new StepResponse(nytt.id, nytt.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDE_MODULE) as BondeService).deleteGardsbildes(id)
    }
  }
)

export const opprettGardsbildeWorkflow = createWorkflow("opprett-gardsbilde", function (inn: Nytt) {
  return new WorkflowResponse(opprettGardsbildeStep(inn))
})

const oppdaterGardsbildeStep = createStep(
  "oppdater-gardsbilde",
  async ({ id, bonde_id, ...endring }: Endring, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const forrige = await finnBilde(bonder, id, bonde_id)
    const sendt = Object.fromEntries(Object.entries(endring).filter(([, verdi]) => verdi !== undefined))
    await bonder.updateGardsbildes({ id, ...sendt })
    return new StepResponse(id, {
      id,
      fil: forrige.fil,
      album: forrige.album,
      tekst: forrige.tekst,
      fokus: forrige.fokus,
    })
  },
  async (forrige, { container }) => {
    if (forrige) {
      await (container.resolve(BONDE_MODULE) as BondeService).updateGardsbildes(forrige)
    }
  }
)

export const oppdaterGardsbildeWorkflow = createWorkflow("oppdater-gardsbilde", function (inn: Endring) {
  return new WorkflowResponse(oppdaterGardsbildeStep(inn))
})

const slettGardsbildeStep = createStep(
  "slett-gardsbilde",
  async ({ id, bonde_id }: { id: string; bonde_id: string }, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    await finnBilde(bonder, id, bonde_id)
    await bonder.softDeleteGardsbildes(id)
    return new StepResponse(id, id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDE_MODULE) as BondeService).restoreGardsbildes(id)
    }
  }
)

export const slettGardsbildeWorkflow = createWorkflow(
  "slett-gardsbilde",
  function (inn: { id: string; bonde_id: string }) {
    return new WorkflowResponse(slettGardsbildeStep(inn))
  }
)

// Ny rekkefølge for alle bildene. Listen må ha med hvert av dem nøyaktig én gang.
const sorterGardsbilderStep = createStep(
  "sorter-gardsbilder",
  async ({ bonde_id, ider }: { bonde_id: string; ider: string[] }, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const finnes = await bonder.listGardsbildes({ bonde_id }, { select: ["id", "rekkefolge"] })
    const hennes = new Set(finnes.map((bilde) => bilde.id))
    if (ider.length !== hennes.size || new Set(ider).size !== ider.length || ider.some((id) => !hennes.has(id))) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.side.rekkefolgeBilder")
    }
    await bonder.updateGardsbildes(ider.map((id, rekkefolge) => ({ id, rekkefolge })))
    return new StepResponse(undefined, finnes.map(({ id, rekkefolge }) => ({ id, rekkefolge })))
  },
  async (forrige, { container }) => {
    if (forrige?.length) {
      await (container.resolve(BONDE_MODULE) as BondeService).updateGardsbildes(forrige)
    }
  }
)

export const sorterGardsbilderWorkflow = createWorkflow(
  "sorter-gardsbilder",
  function (inn: { bonde_id: string; ider: string[] }) {
    return new WorkflowResponse(sorterGardsbilderStep(inn))
  }
)

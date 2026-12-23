import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { avslag } from "../../lib/epost/foresporsel"
import { lesBondetema } from "../../lib/epost/tema"
import { krevGodkjentBonde } from "../../lib/bonde"
import { feil, tekst } from "../../lib/tekster"
import { butikkLenke, sendEpost } from "../../lib/varsel"
import { FORESPORSEL_MODULE } from "../../modules/foresporsel"
import type ForesporselService from "../../modules/foresporsel/service"

// BONDEN MERKER EN FORESPØRSEL i innboksen: lest (når hun åpner den), svart (hun har svart kunden fra sin egen
// e-post) eller avslått. Bare hennes egne. Avslår hun, får kunden beskjed på sitt språk, så hun ikke venter.
// «Lest» overskriver ikke svart eller avslått: å åpne den igjen endrer ingenting.

type Inn = { id: string; status: "lest" | "svart" | "avslatt"; kunde_id: string }
type Forrige = { id: string; status: string; lest_at: Date | null; besvart_at: Date | null }

const settMottakerstatusStep = createStep(
  "sett-mottakerstatus",
  async ({ id, status, kunde_id }: Inn, { container }) => {
    const bonde = await krevGodkjentBonde(container, kunde_id)
    const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
    const [mottaker] = await tjeneste.listForesporselMottakers({ id, bonde_id: bonde.id }, { take: 1 })
    if (!mottaker) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.foresporsel.fantIkke")
    }
    const forrige: Forrige = {
      id,
      status: mottaker.status,
      lest_at: mottaker.lest_at,
      besvart_at: mottaker.besvart_at,
    }
    const na = new Date()
    const endring =
      status === "lest"
        ? mottaker.status === "sendt"
          ? { status, lest_at: na }
          : null
        : mottaker.status === status
          ? null
          : { status, lest_at: mottaker.lest_at ?? na, besvart_at: na }
    if (endring) {
      await tjeneste.updateForesporselMottakers({ id, ...endring })
    }
    return new StepResponse(
      { avslatt: !!endring && status === "avslatt", foresporsel_id: mottaker.foresporsel_id, bonde_id: bonde.id },
      endring ? forrige : null
    )
  },
  async (forrige, { container }) => {
    if (forrige) {
      const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
      await tjeneste.updateForesporselMottakers({
        id: forrige.id,
        status: forrige.status as Inn["status"] | "sendt",
        lest_at: forrige.lest_at,
        besvart_at: forrige.besvart_at,
      })
    }
  }
)

const sendAvslagStep = createStep(
  "send-avslag",
  async (
    { avslatt, foresporsel_id, bonde_id }: { avslatt: boolean; foresporsel_id: string; bonde_id: string },
    { container }
  ) => {
    if (!avslatt) {
      return new StepResponse({ sendt: false })
    }
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const [{ data: foresporsler }, bonde] = await Promise.all([
      query.graph({ entity: "foresporsel", fields: ["epost", "sprak"], filters: { id: foresporsel_id } }),
      lesBondetema(container, { id: bonde_id }),
    ])
    const f = foresporsler[0]
    if (!bonde) {
      return new StepResponse({ sendt: false })
    }
    const epost = avslag(f.sprak, bonde.tema, bonde.merke, butikkLenke(container, "/foresporsel"))
    await sendEpost(container, "foresporsel-avslag", {
      til: [f.epost],
      ...epost,
      avsendernavn: tekst(f.sprak, "epost.folg.fra", { merke: bonde.merke }),
      ingenSvar: true,
    })
    return new StepResponse({ sendt: true })
  }
)

export const settMottakerstatusWorkflow = createWorkflow("sett-mottakerstatus", function (inn: Inn) {
  const svar = settMottakerstatusStep(inn)
  sendAvslagStep(svar)
  return new WorkflowResponse(svar)
})

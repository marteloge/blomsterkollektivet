import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { krevGodkjentBonde } from "../../lib/bonde"
import { foresporselgrunnlag } from "../../lib/samtale"
import { feil } from "../../lib/tekster"
import { FORESPORSEL_MODULE } from "../../modules/foresporsel"
import type ForesporselService from "../../modules/foresporsel/service"
import { settMottakerstatusWorkflow } from "../foresporsel/status"
import { lagSamtaleStep } from "./start"
import { leggTilMeldingStep } from "./skriv"

// GODTA OG AVSLÅ en forespørsel fra konteksten i innboksen. Godta setter mottakerstatusen til «svart», avslå til
// «avslått» og sender kunden den samme e-posten som før (src/workflows/foresporsel/status.ts). Begge legger en linje i
// samtalen når statusen endres, og svarer med samtalens id. Samtalen lages om den ikke finnes (eldre forespørsler).

type Inn = { mottaker_id: string; kunde_id: string; svar: "godta" | "avsla" }

const lesMottakerTilSvarStep = createStep("les-mottaker-til-svar", async ({ mottaker_id, kunde_id }: Inn, { container }) => {
  const bonde = await krevGodkjentBonde(container, kunde_id)
  const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
  const [m] = await tjeneste.listForesporselMottakers({ id: mottaker_id, bonde_id: bonde.id }, { take: 1 })
  const grunnlag = m ? await foresporselgrunnlag(container, m.id) : null
  if (!m || !grunnlag) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.foresporsel.fantIkke")
  }
  return new StepResponse({ forrige: m.status as string, grunnlag })
})

export const svarForesporselWorkflow = createWorkflow("svar-foresporsel", function (inn: Inn) {
  const { forrige, grunnlag } = lesMottakerTilSvarStep(inn)
  const status = transform({ inn }, ({ inn }) => (inn.svar === "godta" ? ("svart" as const) : ("avslatt" as const)))
  settMottakerstatusWorkflow.runAsStep({
    input: transform({ inn, status }, ({ inn, status }) => ({ id: inn.mottaker_id, status, kunde_id: inn.kunde_id })),
  })
  const samtale = lagSamtaleStep(
    transform({ grunnlag }, ({ grunnlag }) => ({ grunnlag, forste: null, valg: { synlig: true } }))
  )
  when("status-endret", { forrige, status }, ({ forrige, status }) => forrige !== status).then(() => {
    leggTilMeldingStep(
      transform({ samtale, status }, ({ samtale, status }) => ({
        samtale_id: samtale.id,
        melding: {
          fra: "system" as const,
          tekst: null,
          system_nokkel: status === "svart" ? "foresporsel.godtatt" : "foresporsel.avslatt",
          system_verdier: {},
        },
      }))
    )
  })
  return new WorkflowResponse(transform({ samtale }, ({ samtale }) => ({ id: samtale.id })))
})

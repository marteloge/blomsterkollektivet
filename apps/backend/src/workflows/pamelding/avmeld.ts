import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendAvmeldingTilBonden, sendAvmeldtAvBonden } from "../../lib/epost/pamelding"
import { erApen, iOslo, lesBondenTil, lesHendelse, lesPameldingRader, pameldingService } from "../../lib/pamelding"
import { feil } from "../../lib/tekster"

// AVMELDING. Deltakeren melder seg av med lenken i e-posten (nokkel), eller bonden melder av én påmelding fra
// listen sin (id, bare hennes egne). Plassene blir ledige med en gang, og den andre parten får en e-post.
// Påmeldingen slettes ikke, så bonden ser hvem som har meldt seg av. Er den meldt av fra før, skjer ingenting.
// E-posten sendes etter at avmeldingen er lagret. sendEpost (src/lib/varsel.ts) kaster ikke, så den kan ikke
// stoppe avmeldingen.

type Inn = { hvem: { nokkel: string } | { id: string; bonde_id: string }; av: "deltaker" | "bonde" }

const lagreAvmeldingStep = createStep(
  "lagre-avmelding",
  async ({ hvem, av }: Inn, { container }) => {
    const [p] = await lesPameldingRader(container, hvem)
    if (!p) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.pamelding.fantIkke")
    }
    if (p.status === "avmeldt") {
      return new StepResponse({ endret: false }, null)
    }
    const hendelse = await lesHendelse(container, { id: p.hendelse_id })
    // Er hendelsen slettet, er det ingenting å melde av. Ellers bare før den begynner.
    if (!hendelse || !erApen(p.dato, hendelse.fra, iOslo())) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.pamelding.kanIkkeAvmelde")
    }
    await pameldingService(container).updatePameldings({
      id: p.id,
      status: "avmeldt",
      avmeldt_at: new Date(),
      avmeldt_av: av,
    })
    const bonde = await lesBondenTil(container, { id: p.bonde_id })
    if (bonde) {
      const data = { pamelding: p, hendelse, bonde }
      await (av === "bonde" ? sendAvmeldtAvBonden(container, data) : sendAvmeldingTilBonden(container, data))
    }
    return new StepResponse({ endret: true }, p.id)
  },
  async (id, { container }) => {
    if (id) {
      await pameldingService(container).updatePameldings({ id, status: "pameldt", avmeldt_at: null, avmeldt_av: null })
    }
  },
)

export const avmeldWorkflow = createWorkflow("avmeld", function (inn: Inn) {
  return new WorkflowResponse(lagreAvmeldingStep(inn))
})

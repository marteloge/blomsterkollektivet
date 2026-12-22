import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendPaminnelse } from "../../lib/epost/pamelding"
import { dagenEtter, iOslo, lesBondenTil, lesHendelse, lesPameldingRader, pameldingService } from "../../lib/pamelding"

// PÅMINNELSEN dagen før, fra kl. 10 norsk tid. Jobben (src/jobs/paminnelse-pamelding.ts) går hver time, så
// sommertid og en server som har vært nede, ikke gjør noe: det som ikke er sendt, sendes neste gang den går samme dag.
// Hver påmelding tas (paminnelse_sendt_at) før e-posten sendes, så ingen får den to ganger. Feiler sendingen, logges
// det (sendEpost i src/lib/varsel.ts), og den prøves ikke igjen: en påminnelse dagen etter er verre enn ingen.
// na kan settes for å kjøre den for et annet tidspunkt.

const KLOKKA = 10 * 60

const sendPaminnelserForImorgenStep = createStep(
  "send-paminnelser-for-imorgen",
  async ({ na }: { na?: string }, { container }) => {
    const oslo = iOslo(na ? new Date(na) : new Date())
    if (oslo.minutter < KLOKKA) {
      return new StepResponse({ sendt: 0 })
    }
    const rader = await lesPameldingRader(container, {
      dato: dagenEtter(oslo.dato),
      status: "pameldt",
      paminnelse_sendt_at: null,
    })
    const tatt = new Set(await pameldingService(container).taPaminnelser(rader.map((r) => r.id)))
    let sendt = 0
    for (const p of rader.filter((r) => tatt.has(r.id))) {
      const [hendelse, bonde] = await Promise.all([
        lesHendelse(container, { id: p.hendelse_id }),
        lesBondenTil(container, { id: p.bonde_id }),
      ])
      // Er hendelsen slettet, er det ingenting å minne om.
      if (!hendelse || !bonde) {
        continue
      }
      await sendPaminnelse(container, { pamelding: p, hendelse, bonde })
      sendt++
    }
    return new StepResponse({ sendt })
  },
)

export const sendPaminnelserWorkflow = createWorkflow("send-paminnelser", function (inn: { na?: string }) {
  return new WorkflowResponse(sendPaminnelserForImorgenStep(inn))
})

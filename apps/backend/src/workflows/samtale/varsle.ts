import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { bondelenke, kundelenke, sendNyeMeldinger } from "../../lib/epost/samtale"
import { lesBondeTilSamtale, samtaleService } from "../../lib/samtale"
import { VARSEL_HVERT_MIN } from "../../modules/samtale/models/felles"

// E-POST OM NYE MELDINGER (src/jobs/samtalevarsler.ts): høyst én e-post per samtale og mottaker hvert kvarter, på
// mottakerens språk (bonde.sprak for bonden, samtalens språk for kunden), med de nye meldingene i. «Nye» er meldingene
// fra den andre siden som ikke er lest, og som kom etter forrige e-post. Leser hun dem før jobben går, kommer det
// ingen e-post. Samtalene tas med varslet_*_at før e-posten sendes (SamtaleService.taVarsler), så to jobber samtidig
// aldri sender den samme.

const sendSamtalevarslerStep = createStep("send-samtalevarsler", async (_: void, { container }) => {
  const service = samtaleService(container)
  let sendt = 0
  for (const hvem of ["bonde", "kunde"] as const) {
    const tatt = await service.taVarsler(hvem, VARSEL_HVERT_MIN)
    for (const { id, forrige } of tatt) {
      const [s] = await service.listSamtales({ id }, { take: 1 })
      const antall = hvem === "bonde" ? s?.ulest_bonde : s?.ulest_kunde
      if (!s || !antall) {
        continue
      }
      const nye = await service.listMeldings(
        {
          samtale_id: id,
          fra: hvem === "bonde" ? "kunde" : "bonde",
          ...(forrige ? { created_at: { $gt: new Date(forrige) } } : {}),
        },
        { order: { created_at: "DESC" }, take: antall }
      )
      const tekster = nye.reverse().flatMap((m) => (m.tekst ? [m.tekst] : []))
      const bonde = await lesBondeTilSamtale(container, s.bonde_id)
      if (!tekster.length || !bonde) {
        continue
      }
      sendt += await sendNyeMeldinger(
        container,
        hvem === "bonde"
          ? { til: bonde.eposter, sprak: bonde.sprak, fra: s.kunde_navn, emne: s.emne, meldinger: tekster, lenke: bondelenke(container, s.id) }
          : {
              til: [s.kunde_epost],
              sprak: s.kunde_sprak,
              fra: bonde.merke,
              emne: s.emne,
              meldinger: tekster,
              lenke: kundelenke(container, s.nokkel),
              bonde: bonde.handle,
            }
      )
    }
  }
  return new StepResponse({ sendt })
})

export const sendSamtalevarslerWorkflow = createWorkflow("send-samtalevarsler", function () {
  return new WorkflowResponse(sendSamtalevarslerStep())
})

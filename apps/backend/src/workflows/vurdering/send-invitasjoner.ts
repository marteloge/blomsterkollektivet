import type { MedusaContainer } from "@medusajs/framework/types"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendInvitasjon } from "../../lib/epost/vurdering"
import { sperredeAdresser } from "../../lib/folging"
import {
  LENKE_DAGER,
  lesBondeTilVurdering,
  lesOrdreForVurdering,
  lesSorter,
  RYDD_DAGER,
  vurderingService,
} from "../../lib/vurdering"
import type { Invitasjonsrad } from "../../modules/vurdering/service"

// UTSENDINGEN av spørsmålene som er klare (sendes_at er passert). Jobben (src/jobs/vurdering-invitasjoner.ts) går hver
// time. Hver invitasjon tas (sendt_at) før e-posten sendes, så ingen får den to ganger, og den prøves ikke igjen:
// ingen påminnelser. Har hun meldt seg av, eller er ordren ikke betalt lenger (kansellert), sendes ingenting, men
// invitasjonen er tatt. Samtidig slettes tilbakemeldingene som er eldre enn to år (personvern, docs/vurderinger.md).
// na kan settes for å kjøre den for et annet tidspunkt.

async function send(container: MedusaContainer, inv: Invitasjonsrad) {
  const ordre = inv.kilde_type === "ordre" ? await lesOrdreForVurdering(container, inv.kilde_id) : null
  const bonde = await lesBondeTilVurdering(container, inv.bonde_id)
  if (!ordre || !bonde) {
    return false
  }
  const sorter = inv.runde === "blomstring" ? await lesSorter(container, ordre.sorter, inv.sprak) : []
  if (inv.runde === "blomstring" && !sorter.length) {
    return false
  }
  await sendInvitasjon(container, inv, bonde, sorter)
  return true
}

const sendVurderingsinvitasjonerStep = createStep(
  "send-vurderingsinvitasjoner",
  async ({ na }: { na?: string }, { container }) => {
    const tid = na ? new Date(na) : new Date()
    const service = vurderingService(container)
    const ider = await service.taInvitasjoner(tid, LENKE_DAGER)
    const rader = ider.length ? await service.listVurderingInvitasjons({ id: ider }) : []
    const avmeldt = new Set(
      rader.length
        ? (await service.listVurderingAvmeldings({ epost: [...new Set(rader.map((r) => r.epost.toLowerCase()))] })).map(
            (a) => a.epost
          )
        : []
    )
    // Sperret (kom ikke fram, søppel), stoppet all e-post eller pause: ingen spørsmål heller (src/lib/folging.ts).
    const sperret = await sperredeAdresser(
      container,
      rader.map((r) => r.epost),
      tid
    )
    let sendt = 0
    for (const inv of rader) {
      const epost = inv.epost.toLowerCase()
      if (!avmeldt.has(epost) && !sperret.has(epost) && (await send(container, inv))) {
        sendt++
      }
    }
    await service.ryddGamle(new Date(tid.getTime() - RYDD_DAGER * 86_400_000))
    return new StepResponse({ sendt, tatt: rader.length })
  }
)

export const sendVurderingsinvitasjonerWorkflow = createWorkflow("send-vurderingsinvitasjoner", function (inn: { na?: string }) {
  return new WorkflowResponse(sendVurderingsinvitasjonerStep(inn))
})

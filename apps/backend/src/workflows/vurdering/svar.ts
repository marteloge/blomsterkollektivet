import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendSvarTilKunden } from "../../lib/epost/vurdering"
import { feil } from "../../lib/tekster"
import { lesBondeTilVurdering, vurderingService } from "../../lib/vurdering"
import type { Kilde } from "../../modules/bondeapi/models/felles"
import { loggEndringStep } from "../bondeapi/logg"

// SVAR FRA BONDEN. Under en omtale: ett svar, som står på siden og kan endres. Kunden får e-post første gang.
// På en tilbakemelding: svaret går til kunden på e-post gjennom oss, så ingen ser den andres adresse, og lagres så
// bonden ser hva hun har svart. Bare bondens egne vurderinger, og ikke en omtale Marte har fjernet.
// Fra API-et (apiSvarPaVurderingWorkflow) logges svaret med nøkkelen, før e-posten går.

type Inn = { bonde_id: string; vurdering_id: string; tekst: string; offentlig: boolean }
type Lagret = { send: boolean; forrige: string | null }
type Angre = { id: string; forrige: { tekst: string; endret_at: Date | null } | null }

const lagreSvarPaVurderingStep = createStep(
  "lagre-svar-pa-vurdering",
  async (inn: Inn, { container }): Promise<StepResponse<Lagret, Angre>> => {
    const service = vurderingService(container)
    const [v] = await service.listVurderings({ id: inn.vurdering_id, bonde_id: inn.bonde_id })
    if (!v || v.status === "fjernet") {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.vurdering.fantIkke")
    }
    const [inv] = await service.listVurderingInvitasjons({ id: v.invitasjon_id })
    if (inn.offentlig) {
      if (v.syn === "bonde") {
        throw feil(MedusaError.Types.NOT_ALLOWED, "feil.vurdering.ikkeOmtale")
      }
      const [finnes] = await service.listVurderingSvars({ vurdering_id: v.id, offentlig: true })
      if (finnes) {
        await service.updateVurderingSvars({ id: finnes.id, tekst: inn.tekst, endret_at: new Date() })
        return new StepResponse(
          { send: false, forrige: finnes.tekst },
          { id: finnes.id, forrige: { tekst: finnes.tekst, endret_at: finnes.endret_at } }
        )
      }
    } else if (v.syn === "side" && !inv?.framkomst) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.vurdering.ikkePrivat")
    }
    const svar = await service.createVurderingSvars({ vurdering_id: v.id, offentlig: inn.offentlig, tekst: inn.tekst })
    if (!inn.offentlig && !v.lest_at) {
      await service.updateVurderings({ id: v.id, lest_at: new Date() })
    }
    return new StepResponse({ send: true, forrige: null }, { id: svar.id, forrige: null })
  },
  async (angre, { container }) => {
    if (!angre) {
      return
    }
    const service = vurderingService(container)
    if (angre.forrige) {
      await service.updateVurderingSvars({ id: angre.id, ...angre.forrige })
    } else {
      await service.deleteVurderingSvars(angre.id)
    }
  }
)

const sendSvarPaVurderingStep = createStep(
  "send-svar-pa-vurdering",
  async ({ inn, send }: { inn: Inn; send: boolean }, { container }) => {
    if (!send) {
      return new StepResponse(null)
    }
    const service = vurderingService(container)
    const [v] = await service.listVurderings({ id: inn.vurdering_id })
    const [inv] = v ? await service.listVurderingInvitasjons({ id: v.invitasjon_id }) : []
    const bonde = await lesBondeTilVurdering(container, inn.bonde_id)
    if (v && inv && bonde) {
      await sendSvarTilKunden(container, { inv, vurdering: v, bonde, tekst: inn.tekst, offentlig: inn.offentlig })
    }
    return new StepResponse(null)
  }
)

export const svarPaVurderingWorkflow = createWorkflow("svar-pa-vurdering", function (inn: Inn) {
  const lagret = lagreSvarPaVurderingStep(inn)
  sendSvarPaVurderingStep(transform({ inn, lagret }, ({ inn, lagret }) => ({ inn, send: lagret.send })))
  return new WorkflowResponse({ ok: true })
})

export const apiSvarPaVurderingWorkflow = createWorkflow(
  "api-svar-pa-vurdering",
  function (inn: Inn & { kilde: Kilde; nokkel_id: string }) {
    const svar = transform({ inn }, ({ inn }) => ({
      bonde_id: inn.bonde_id,
      vurdering_id: inn.vurdering_id,
      tekst: inn.tekst,
      offentlig: inn.offentlig,
    }))
    const lagret = lagreSvarPaVurderingStep(svar)
    loggEndringStep(
      transform({ inn, lagret }, ({ inn, lagret }) => ({
        bonde_id: inn.bonde_id,
        kilde: inn.kilde,
        nokkel_id: inn.nokkel_id,
        handling: inn.offentlig ? (lagret.forrige === null ? "svar" : "endre_svar") : "svar_epost",
        mal_type: "vurdering",
        mal_id: inn.vurdering_id,
        for: lagret.forrige,
        etter: { tekst: inn.tekst, offentlig: inn.offentlig },
      }))
    )
    sendSvarPaVurderingStep(transform({ svar, lagret }, ({ svar, lagret }) => ({ inn: svar, send: lagret.send })))
    return new WorkflowResponse({ ok: true })
  }
)

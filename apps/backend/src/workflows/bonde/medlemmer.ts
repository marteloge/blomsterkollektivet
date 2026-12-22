import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createRemoteLinkStep, dismissRemoteLinkStep } from "@medusajs/medusa/core-flows"
import { feil } from "../../lib/tekster"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"

// MEDLEMMER: kundekontoene som hører til en bonde. Det er de som får bondens sider i butikken.

export const medlemSkjema = z.object({ epost: z.string().trim().toLowerCase().pipe(z.email()) })

const lenke = (bonde_id: string, kunde_id: string) => ({
  [BONDE_MODULE]: { bonde_id },
  [Modules.CUSTOMER]: { customer_id: kunde_id },
})

// En konto hører til høyst én bonde.
export const kundeUtenBondeStep = createStep(
  "kunde-uten-bonde",
  async ({ kunde_id }: { kunde_id: string }, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "customer",
      fields: ["id", "bonde.merke"],
      filters: { id: kunde_id },
    })
    // Også når en kunde søker om å bli bonde (opprett-bonde.ts), så meldingene oversettes.
    if (!data[0]) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeKontoen")
    }
    if (data[0].bonde) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kontoenHarBonde", { merke: data[0].bonde.merke })
    }
    return new StepResponse(kunde_id)
  }
)

// Kontoen må finnes fra før: den som skal kobles til, lager konto i butikken selv.
// Adressen sammenlignes nøyaktig. Butikken lagrer e-postadresser med små bokstaver.
const finnKundeStep = createStep("finn-kunde", async ({ epost }: { epost: string }, { container }) => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "customer",
    fields: ["id"],
    filters: { email: epost, has_account: true },
  })
  if (!data[0]) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Fant ingen konto med adressen ${epost}. Kontoen må lages i butikken først.`
    )
  }
  return new StepResponse(data[0].id)
})

const bondeFinnesStep = createStep("bonde-finnes", async ({ bonde_id }: { bonde_id: string }, { container }) => {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  // Kaster «ikke funnet» hvis bonden ikke finnes.
  await bonder.retrieveBonde(bonde_id)
  return new StepResponse(bonde_id)
})

export const kobleKundeTilBondeWorkflow = createWorkflow(
  "koble-kunde-til-bonde",
  function (inn: { bonde_id: string; epost: string }) {
    bondeFinnesStep({ bonde_id: inn.bonde_id })
    const kunde_id = finnKundeStep({ epost: inn.epost })
    kundeUtenBondeStep({ kunde_id })
    createRemoteLinkStep(transform({ inn, kunde_id }, ({ inn, kunde_id }) => [lenke(inn.bonde_id, kunde_id)]))
    return new WorkflowResponse(kunde_id)
  }
)

export const fjernKundeFraBondeWorkflow = createWorkflow(
  "fjern-kunde-fra-bonde",
  function (inn: { bonde_id: string; kunde_id: string }) {
    dismissRemoteLinkStep(transform({ inn }, ({ inn }) => [lenke(inn.bonde_id, inn.kunde_id)]))
    return new WorkflowResponse(inn.kunde_id)
  }
)

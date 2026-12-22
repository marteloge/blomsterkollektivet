import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { z } from "@medusajs/framework/zod"
import { osloDato } from "../../lib/folging"
import { feil } from "../../lib/tekster"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { BONDEAPI_MODULE } from "../../modules/bondeapi"
import type { Kilde } from "../../modules/bondeapi/models/felles"
import type BondeapiService from "../../modules/bondeapi/service"
import { opprettHendelseWorkflow, oppdaterHendelseWorkflow } from "../bondeside/hendelser"
import { lagreSidedelWorkflow } from "../bondeside/side"
import type { HendelseEndring, Lagringsdel, NyHendelse } from "../bondeside/skjema"
import { sokOmDroppWorkflow } from "../dropp/droppsoknad"
import { droppsoknadSkjema } from "../dropp/skjema"
import { loggEndringStep } from "./logg"

// ENDRINGER GJORT MED EN NØKKEL. Hver arbeidsflyt her kjører den samme arbeidsflyten som Bakrommet (prinsipp 1 i
// docs/api-og-mcp.md), og skriver så endringen i loggen med nøkkelen. Feiler loggen, angres endringen.

// kilde: «api» med en nøkkel, «mcp» med en tilkobling fra MCP-tjenesten (nokkel_id er da tilkoblingen).
type Hvem = { bonde_id: string; nokkel_id: string; kilde: Exclude<Kilde, "bakrommet"> }

// SIDEN. «deler» er rekkefølgen og hva som er skjult, de andre er innholdet i én del.
type SidedelInn = Hvem & { del: Lagringsdel | "deler"; verdi: unknown }

const lesSidedelStep = createStep("les-sidedel", async ({ bonde_id, del }: SidedelInn, { container }) => {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const [rad] = await bonder.listBondesides({ bonde_id }, { take: 1, select: [del] })
  // Uten rad har hun ikke lagret noe ennå, og siden er standardsiden.
  return new StepResponse((rad?.[del] as unknown) ?? null)
})

export const apiLagreSidedelWorkflow = createWorkflow("api-lagre-sidedel", function (inn: SidedelInn) {
  const forrige = lesSidedelStep(inn)
  lagreSidedelWorkflow.runAsStep({
    input: transform({ inn }, ({ inn }) => ({ bonde_id: inn.bonde_id, del: inn.del, verdi: inn.verdi })),
  })
  loggEndringStep(
    transform({ inn, forrige }, ({ inn, forrige }) => ({
      bonde_id: inn.bonde_id,
      kilde: inn.kilde,
      nokkel_id: inn.nokkel_id,
      handling: "endre",
      mal_type: "side",
      mal_id: inn.del,
      for: forrige,
      etter: inn.verdi,
    }))
  )
  return new WorkflowResponse(inn.del)
})

// HENDELSER. En hendelse lagt inn med en nøkkel står på siden med en gang, men e-posten til følgerne venter til
// bonden bekrefter (prinsipp 3). Derfor varsle: false, og en rad i venter_bekreftelse.
type NyInn = Hvem & NyHendelse

const apiVenterBekreftelseStep = createStep(
  "api-venter-bekreftelse",
  async ({ bonde_id, hendelse_id, nokkel_id }: { bonde_id: string; nokkel_id: string; hendelse_id: string }, { container }) => {
    const api: BondeapiService = container.resolve(BONDEAPI_MODULE)
    const ny = await api.createVenterBekreftelses({ bonde_id, hendelse_id, nokkel_id })
    return new StepResponse(ny.id, ny.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDEAPI_MODULE) as BondeapiService).deleteVenterBekreftelses(id)
    }
  }
)

export const apiOpprettHendelseWorkflow = createWorkflow("api-opprett-hendelse", function (inn: NyInn) {
  const hendelse = transform({ inn }, ({ inn }) => {
    const { nokkel_id: _nokkel, kilde: _kilde, ...felt } = inn
    return felt
  })
  const id = opprettHendelseWorkflow.runAsStep({
    input: transform({ hendelse }, ({ hendelse }) => ({ ...hendelse, varsle: false })),
  })
  apiVenterBekreftelseStep(
    transform({ inn, id }, ({ inn, id }) => ({ bonde_id: inn.bonde_id, nokkel_id: inn.nokkel_id, hendelse_id: id }))
  )
  loggEndringStep(
    transform({ inn, id, hendelse }, ({ inn, id, hendelse }) => {
      const { bonde_id: _bonde, ...etter } = hendelse
      return {
        bonde_id: inn.bonde_id,
        kilde: inn.kilde,
        nokkel_id: inn.nokkel_id,
        handling: "opprett",
        mal_type: "hendelse",
        mal_id: id,
        etter,
      }
    })
  )
  return new WorkflowResponse(id)
})

type EndreInn = Hvem & HendelseEndring & { id: string }

// Feltene som endres, slik de var. Hendelsen må være bondens.
const apiLesHendelseStep = createStep("api-les-hendelse", async (inn: EndreInn, { container }) => {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const [hendelse] = await bonder.listHendelses({ id: inn.id, bonde_id: inn.bonde_id }, { take: 1 })
  if (!hendelse) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeHendelsen")
  }
  const felt = Object.keys(inn).filter((navn) => !["id", "bonde_id", "nokkel_id", "kilde"].includes(navn))
  return new StepResponse(Object.fromEntries(felt.map((navn) => [navn, hendelse[navn as keyof typeof hendelse]])))
})

export const apiEndreHendelseWorkflow = createWorkflow("api-endre-hendelse", function (inn: EndreInn) {
  const forrige = apiLesHendelseStep(inn)
  const endring = transform({ inn }, ({ inn }) => {
    const { nokkel_id: _nokkel, kilde: _kilde, ...felt } = inn
    return felt
  })
  oppdaterHendelseWorkflow.runAsStep({ input: endring })
  loggEndringStep(
    transform({ inn, forrige, endring }, ({ inn, forrige, endring }) => {
      const { id: _id, bonde_id: _bonde, ...etter } = endring
      return {
        bonde_id: inn.bonde_id,
        kilde: inn.kilde,
        nokkel_id: inn.nokkel_id,
        handling: "endre",
        mal_type: "hendelse",
        mal_id: inn.id,
        for: forrige,
        etter,
      }
    })
  )
  return new WorkflowResponse(inn.id)
})

// BEKREFT: bonden sier ja til e-posten om en hendelse som ble lagt inn med en nøkkel. Er hendelsen fram i tid,
// sendes hendelse.lagt_ut, slik som når hun legger den inn i Bakrommet. Er den passert, sendes ingenting.
type BekreftInn = { bonde_id: string; hendelse_id: string; kilde: Kilde; nokkel_id: string | null }

const apiBekreftHendelseStep = createStep(
  "api-bekreft-hendelse",
  async ({ bonde_id, hendelse_id }: BekreftInn, { container }) => {
    const api: BondeapiService = container.resolve(BONDEAPI_MODULE)
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const [venter] = await api.listVenterBekreftelses({ bonde_id, hendelse_id, bekreftet_at: null }, { take: 1 })
    const [hendelse] = venter ? await bonder.listHendelses({ id: hendelse_id, bonde_id }, { take: 1 }) : []
    if (!venter || !hendelse) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.bondeapi.ingentingABekrefte")
    }
    await api.updateVenterBekreftelses({ id: venter.id, bekreftet_at: new Date() })
    return new StepResponse({ sendes: hendelse.dato >= osloDato() }, venter.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDEAPI_MODULE) as BondeapiService).updateVenterBekreftelses({ id, bekreftet_at: null })
    }
  }
)

export const bekreftHendelseWorkflow = createWorkflow("bekreft-hendelse", function (inn: BekreftInn) {
  const svar = apiBekreftHendelseStep(inn)
  when({ svar }, ({ svar }) => svar.sendes).then(() => {
    emitEventStep({ eventName: "hendelse.lagt_ut", data: transform({ inn }, ({ inn }) => ({ id: inn.hendelse_id })) })
  })
  loggEndringStep(
    transform({ inn, svar }, ({ inn, svar }) => ({
      bonde_id: inn.bonde_id,
      kilde: inn.kilde,
      nokkel_id: inn.nokkel_id,
      handling: "bekreft",
      mal_type: "hendelse",
      mal_id: inn.hendelse_id,
      etter: { epost_til_folgerne: svar.sendes },
    }))
  )
  return new WorkflowResponse(svar)
})

// DROPP. En søknad med en nøkkel er en søknad til oss som før (prinsipp 3). Administrator godkjenner den.
type SoknadInn = Hvem & z.input<typeof droppsoknadSkjema>

export const apiSokOmDroppWorkflow = createWorkflow("api-sok-om-dropp", function (inn: SoknadInn) {
  const soknad = transform({ inn }, ({ inn }) => {
    const { nokkel_id: _nokkel, kilde: _kilde, ...felt } = inn
    return felt
  })
  const id = sokOmDroppWorkflow.runAsStep({ input: soknad })
  loggEndringStep(
    transform({ inn, id, soknad }, ({ inn, id, soknad }) => {
      const { bonde_id: _bonde, ...etter } = soknad
      return {
        bonde_id: inn.bonde_id,
        kilde: inn.kilde,
        nokkel_id: inn.nokkel_id,
        handling: "soknad",
        mal_type: "droppsoknad",
        mal_id: id,
        etter,
      }
    })
  )
  return new WorkflowResponse(id)
})

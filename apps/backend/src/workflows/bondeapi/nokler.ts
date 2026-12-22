import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { z } from "@medusajs/framework/zod"
import { harTilgang, lesAbonnement } from "../../lib/niva"
import { feil, norsk } from "../../lib/tekster"
import { BONDEAPI_MODULE } from "../../modules/bondeapi"
import { TILGANGER } from "../../modules/bondeapi/models/felles"
import type BondeapiService from "../../modules/bondeapi/service"
import { loggEndringStep } from "./logg"

// NØKLENE til API-et. Bonden lager og trekker tilbake nøkler i Bakrommet (/admin/api). Selve nøkkelen lages i ruten
// og vises én gang. Hit kommer bare prefikset og hashen, så nøkkelen aldri ligger i en arbeidsflyt.

// Hvor mange nøkler som virker samtidig. Det er ikke bestemt om Premium skal ha flere (docs/api-og-mcp.md). Ti
// holder til regnearket, KI-en og en reserve, og hindrer at en konto fyller tabellen.
export const MAKS_NOKLER = 10

export const nyNokkelSkjema = z.object({
  navn: z
    .string()
    .trim()
    .refine((navn) => navn.length >= 1 && navn.length <= 60, norsk("skjema.bondeapi.navn")),
  tilganger: z
    .array(z.enum(TILGANGER))
    .refine((liste) => liste.length > 0, norsk("skjema.bondeapi.tilganger"))
    .transform((liste) => [...new Set(liste)]),
})
export type NyNokkel = z.output<typeof nyNokkelSkjema>

type LagInn = NyNokkel & { bonde_id: string; kunde_id: string; prefiks: string; hash: string }

const lagApiNokkelStep = createStep(
  "lag-api-nokkel",
  async ({ bonde_id, kunde_id, navn, tilganger, prefiks, hash }: LagInn, { container }) => {
    if (!harTilgang(await lesAbonnement(container, bonde_id), "api")) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.bondeapi.kreverPremium")
    }
    const api: BondeapiService = container.resolve(BONDEAPI_MODULE)
    const [, aktive] = await api.listAndCountApiNokkels({ bonde_id, tilbakekalt_at: null }, { take: 1 })
    if (aktive >= MAKS_NOKLER) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.bondeapi.forMangeNokler", { antall: MAKS_NOKLER })
    }
    const ny = await api.createApiNokkels({
      bonde_id,
      navn,
      prefiks,
      hash,
      tilganger: tilganger as never,
      opprettet_av: kunde_id,
    })
    return new StepResponse(ny.id, ny.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDEAPI_MODULE) as BondeapiService).deleteApiNokkels(id)
    }
  }
)

export const lagApiNokkelWorkflow = createWorkflow("lag-api-nokkel", function (inn: LagInn) {
  const id = lagApiNokkelStep(inn)
  loggEndringStep(
    transform({ inn, id }, ({ inn, id }) => ({
      bonde_id: inn.bonde_id,
      kilde: "bakrommet" as const,
      nokkel_id: id,
      handling: "lag_nokkel",
      mal_type: "api_nokkel",
      mal_id: id,
      etter: { navn: inn.navn, prefiks: inn.prefiks, tilganger: inn.tilganger },
    }))
  )
  return new WorkflowResponse(id)
})

type TrekkInn = { bonde_id: string; id: string }

// En nøkkel som er trukket tilbake, virker ikke fra neste kall. Er den trukket fra før, skjer ingenting.
const trekkTilbakeApiNokkelStep = createStep(
  "trekk-tilbake-api-nokkel",
  async ({ bonde_id, id }: TrekkInn, { container }) => {
    const api: BondeapiService = container.resolve(BONDEAPI_MODULE)
    const [nokkel] = await api.listApiNokkels({ id, bonde_id }, { take: 1 })
    if (!nokkel) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.bondeapi.fantIkkeNokkel")
    }
    const svar = { endret: !nokkel.tilbakekalt_at, navn: nokkel.navn, prefiks: nokkel.prefiks }
    if (!svar.endret) {
      return new StepResponse<typeof svar, string | null>(svar, null)
    }
    await api.updateApiNokkels({ id, tilbakekalt_at: new Date() })
    return new StepResponse<typeof svar, string | null>(svar, id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDEAPI_MODULE) as BondeapiService).updateApiNokkels({ id, tilbakekalt_at: null })
    }
  }
)

export const trekkTilbakeApiNokkelWorkflow = createWorkflow("trekk-tilbake-api-nokkel", function (inn: TrekkInn) {
  const svar = trekkTilbakeApiNokkelStep(inn)
  // Var den trukket fra før, er det ingenting å logge.
  when({ svar }, ({ svar }) => svar.endret).then(() => {
    loggEndringStep(
      transform({ inn, svar }, ({ inn, svar }) => ({
        bonde_id: inn.bonde_id,
        kilde: "bakrommet" as const,
        nokkel_id: inn.id,
        handling: "trekk_tilbake",
        mal_type: "api_nokkel",
        mal_id: inn.id,
        etter: { navn: svar.navn, prefiks: svar.prefiks },
      }))
    )
  })
  return new WorkflowResponse(svar)
})
